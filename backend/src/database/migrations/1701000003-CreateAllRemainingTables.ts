import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateAllRemainingTables1701000003 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // TEMPLATES
    await queryRunner.query(`
      CREATE TABLE templates (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
        created_by UUID REFERENCES users(id),

        name VARCHAR(255) NOT NULL,
        description TEXT,
        category VARCHAR(100),
        tags TEXT[],

        content JSONB NOT NULL,

        is_shared BOOLEAN DEFAULT false,
        is_public BOOLEAN DEFAULT false,

        version INTEGER DEFAULT 1,
        parent_template_id UUID REFERENCES templates(id),

        usage_count INTEGER DEFAULT 0,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX idx_templates_workspace ON templates(workspace_id);
      CREATE INDEX idx_templates_category ON templates(category);
    `);

    // CPQ - PRODUCTS
    await queryRunner.query(`
      CREATE TABLE products (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,

        sku VARCHAR(100) NOT NULL,
        name VARCHAR(255) NOT NULL,
        description TEXT,

        price DECIMAL(15, 2) NOT NULL,
        currency VARCHAR(3) DEFAULT 'USD',

        pricing_type VARCHAR(50) DEFAULT 'one_time',
        billing_interval VARCHAR(20),
        billing_interval_count INTEGER DEFAULT 1,

        cost DECIMAL(15, 2),

        image_url TEXT,
        custom_fields JSONB,

        is_active BOOLEAN DEFAULT true,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

        UNIQUE(workspace_id, sku)
      );

      CREATE INDEX idx_products_workspace ON products(workspace_id);
    `);

    // CPQ - PRICING TABLES
    await queryRunner.query(`
      CREATE TABLE pricing_tables (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        document_id UUID REFERENCES documents(id) ON DELETE CASCADE,

        config JSONB NOT NULL,

        subtotal DECIMAL(15, 2),
        discount DECIMAL(15, 2),
        tax DECIMAL(15, 2),
        total DECIMAL(15, 2),
        currency VARCHAR(3) DEFAULT 'USD',

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE pricing_table_items (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        pricing_table_id UUID REFERENCES pricing_tables(id) ON DELETE CASCADE,
        product_id UUID REFERENCES products(id),

        name VARCHAR(255) NOT NULL,
        description TEXT,
        quantity DECIMAL(10, 2) DEFAULT 1,
        unit_price DECIMAL(15, 2) NOT NULL,
        discount_percent DECIMAL(5, 2) DEFAULT 0,
        discount_amount DECIMAL(15, 2) DEFAULT 0,
        tax_percent DECIMAL(5, 2) DEFAULT 0,

        line_total DECIMAL(15, 2) NOT NULL,

        order_index INTEGER NOT NULL,
        section VARCHAR(100),

        custom_fields JSONB,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // FORMS
    await queryRunner.query(`
      CREATE TABLE forms (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
        created_by UUID REFERENCES users(id),
        template_id UUID REFERENCES templates(id),

        name VARCHAR(255) NOT NULL,
        description TEXT,

        config JSONB NOT NULL,

        is_published BOOLEAN DEFAULT false,
        public_url VARCHAR(255) UNIQUE,

        allow_multiple_submissions BOOLEAN DEFAULT true,
        require_authentication BOOLEAN DEFAULT false,
        redirect_url TEXT,
        custom_thank_you_message TEXT,

        view_count INTEGER DEFAULT 0,
        submission_count INTEGER DEFAULT 0,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX idx_forms_workspace ON forms(workspace_id);
      CREATE INDEX idx_forms_public_url ON forms(public_url);

      CREATE TABLE form_submissions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        form_id UUID REFERENCES forms(id) ON DELETE CASCADE,

        submitter_email VARCHAR(255),
        submitter_name VARCHAR(255),
        submitter_ip VARCHAR(45),

        data_ref VARCHAR(255),

        status VARCHAR(50) DEFAULT 'submitted',

        document_ids UUID[],

        submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        processed_at TIMESTAMP
      );

      CREATE INDEX idx_form_submissions_form ON form_submissions(form_id);
    `);

    // APPROVALS
    await queryRunner.query(`
      CREATE TABLE approval_workflows (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
        created_by UUID REFERENCES users(id),

        name VARCHAR(255) NOT NULL,
        description TEXT,

        conditions JSONB,

        is_active BOOLEAN DEFAULT true,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE approval_workflow_steps (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        workflow_id UUID REFERENCES approval_workflows(id) ON DELETE CASCADE,

        step_order INTEGER NOT NULL,
        approver_id UUID REFERENCES users(id),
        approver_role VARCHAR(50),

        conditions JSONB,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

        UNIQUE(workflow_id, step_order)
      );

      CREATE TABLE document_approvals (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
        workflow_id UUID REFERENCES approval_workflows(id),

        status VARCHAR(50) DEFAULT 'pending',

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE approval_step_instances (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        approval_id UUID REFERENCES document_approvals(id) ON DELETE CASCADE,
        step_id UUID REFERENCES approval_workflow_steps(id),
        approver_id UUID REFERENCES users(id) NOT NULL,

        step_order INTEGER NOT NULL,
        status VARCHAR(50) DEFAULT 'pending',

        decision_at TIMESTAMP,
        decision_note TEXT,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX idx_approval_step_instances_approval ON approval_step_instances(approval_id);
    `);

    // PAYMENTS
    await queryRunner.query(`
      CREATE TABLE payment_configurations (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,

        gateway VARCHAR(50) NOT NULL,

        credentials_encrypted BYTEA NOT NULL,

        is_active BOOLEAN DEFAULT true,
        is_test_mode BOOLEAN DEFAULT false,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE payment_requests (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
        document_id UUID REFERENCES documents(id),
        form_id UUID REFERENCES forms(id),

        gateway VARCHAR(50) NOT NULL,

        amount DECIMAL(15, 2) NOT NULL,
        currency VARCHAR(3) DEFAULT 'USD',

        payment_type VARCHAR(50) DEFAULT 'one_time',

        installment_count INTEGER,
        installment_interval VARCHAR(20),

        recurring_interval VARCHAR(20),
        recurring_interval_count INTEGER,

        status VARCHAR(50) DEFAULT 'pending',

        gateway_payment_id VARCHAR(255),
        gateway_customer_id VARCHAR(255),

        metadata JSONB,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

        CHECK (document_id IS NOT NULL OR form_id IS NOT NULL)
      );

      CREATE TABLE payment_transactions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        payment_request_id UUID REFERENCES payment_requests(id) ON DELETE CASCADE,

        transaction_type VARCHAR(50) NOT NULL,

        amount DECIMAL(15, 2) NOT NULL,
        currency VARCHAR(3) DEFAULT 'USD',

        status VARCHAR(50) DEFAULT 'pending',

        gateway_transaction_id VARCHAR(255),
        gateway_response JSONB,

        error_message TEXT,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX idx_payment_transactions_request ON payment_transactions(payment_request_id);
    `);

    // INTEGRATIONS
    await queryRunner.query(`
      CREATE TABLE integration_connections (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,

        integration_type VARCHAR(100) NOT NULL,

        access_token_encrypted BYTEA,
        refresh_token_encrypted BYTEA,
        token_expires_at TIMESTAMP,

        metadata JSONB,

        is_active BOOLEAN DEFAULT true,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE crm_field_mappings (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        connection_id UUID REFERENCES integration_connections(id) ON DELETE CASCADE,

        document_field VARCHAR(255) NOT NULL,
        crm_object VARCHAR(100) NOT NULL,
        crm_field VARCHAR(255) NOT NULL,

        sync_direction VARCHAR(20) DEFAULT 'bidirectional',

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // WEBHOOKS
    await queryRunner.query(`
      CREATE TABLE webhooks (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,

        url TEXT NOT NULL,
        secret VARCHAR(255),

        events TEXT[] NOT NULL,

        is_active BOOLEAN DEFAULT true,

        max_retries INTEGER DEFAULT 3,
        retry_delay_seconds INTEGER DEFAULT 60,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE webhook_deliveries (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        webhook_id UUID REFERENCES webhooks(id) ON DELETE CASCADE,

        event_type VARCHAR(100) NOT NULL,
        payload JSONB NOT NULL,

        status VARCHAR(50) DEFAULT 'pending',

        attempts INTEGER DEFAULT 0,
        last_attempt_at TIMESTAMP,

        response_status_code INTEGER,
        response_body TEXT,
        error_message TEXT,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX idx_webhook_deliveries_webhook ON webhook_deliveries(webhook_id);
      CREATE INDEX idx_webhook_deliveries_status ON webhook_deliveries(status);
    `);

    // ACTIVITY LOG & AUDIT
    await queryRunner.query(`
      CREATE TABLE activity_log (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
        user_id UUID REFERENCES users(id),

        entity_type VARCHAR(50) NOT NULL,
        entity_id UUID NOT NULL,
        action VARCHAR(100) NOT NULL,

        ip_address VARCHAR(45),
        user_agent TEXT,
        metadata JSONB,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX idx_activity_log_workspace ON activity_log(workspace_id);
      CREATE INDEX idx_activity_log_entity ON activity_log(entity_type, entity_id);
      CREATE INDEX idx_activity_log_created_at ON activity_log(created_at);

      CREATE TABLE signature_certificates (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
        recipient_id UUID REFERENCES document_recipients(id),

        certificate_data JSONB NOT NULL,

        certificate_pdf_url TEXT,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX idx_signature_certificates_document ON signature_certificates(document_id);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS signature_certificates CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS activity_log CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS webhook_deliveries CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS webhooks CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS crm_field_mappings CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS integration_connections CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS payment_transactions CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS payment_requests CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS payment_configurations CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS approval_step_instances CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS document_approvals CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS approval_workflow_steps CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS approval_workflows CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS form_submissions CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS forms CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS pricing_table_items CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS pricing_tables CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS products CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS templates CASCADE;`);
  }
}
