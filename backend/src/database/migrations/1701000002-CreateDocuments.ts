import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateDocuments1701000002 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create documents table
    await queryRunner.query(`
      CREATE TABLE documents (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
        created_by UUID REFERENCES users(id),
        template_id UUID,

        name VARCHAR(255) NOT NULL,
        status VARCHAR(50) DEFAULT 'draft',

        content JSONB NOT NULL,
        filled_data JSONB,

        pdf_file_path TEXT,
        pdf_generated_at TIMESTAMP,

        metadata JSONB,

        access_code VARCHAR(50),
        require_id_check BOOLEAN DEFAULT false,

        expires_at TIMESTAMP,
        completed_at TIMESTAMP,
        completed_by UUID REFERENCES users(id),

        view_count INTEGER DEFAULT 0,
        last_viewed_at TIMESTAMP,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create document_recipients table
    await queryRunner.query(`
      CREATE TABLE document_recipients (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        document_id UUID REFERENCES documents(id) ON DELETE CASCADE,

        email VARCHAR(255) NOT NULL,
        first_name VARCHAR(100),
        last_name VARCHAR(100),
        role VARCHAR(50) NOT NULL,

        signing_order INTEGER DEFAULT 0,

        status VARCHAR(50) DEFAULT 'pending',

        access_code VARCHAR(50),
        require_id_check BOOLEAN DEFAULT false,

        sent_at TIMESTAMP,
        viewed_at TIMESTAMP,
        completed_at TIMESTAMP,
        declined_at TIMESTAMP,
        decline_reason TEXT,

        signature_data JSONB,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create document_versions table
    await queryRunner.query(`
      CREATE TABLE document_versions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
        version_number INTEGER NOT NULL,
        content_ref VARCHAR(255),
        created_by UUID REFERENCES users(id),
        change_description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

        UNIQUE(document_id, version_number)
      );
    `);

    // Create document_bundles table
    await queryRunner.query(`
      CREATE TABLE document_bundles (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
        created_by UUID REFERENCES users(id),

        name VARCHAR(255) NOT NULL,
        description TEXT,
        status VARCHAR(50) DEFAULT 'draft',

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await queryRunner.query(`
      CREATE TABLE document_bundle_items (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        bundle_id UUID REFERENCES document_bundles(id) ON DELETE CASCADE,
        document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
        order_index INTEGER NOT NULL,

        UNIQUE(bundle_id, document_id)
      );
    `);

    // Create indexes
    await queryRunner.query(`
      CREATE INDEX idx_documents_workspace ON documents(workspace_id);
      CREATE INDEX idx_documents_status ON documents(status);
      CREATE INDEX idx_documents_created_by ON documents(created_by);
      CREATE INDEX idx_documents_content ON documents USING GIN (content);
      CREATE INDEX idx_documents_filled_data ON documents USING GIN (filled_data);
      CREATE INDEX idx_documents_metadata ON documents USING GIN (metadata);
      CREATE INDEX idx_documents_name_search ON documents USING GIN (to_tsvector('english', name));
      CREATE INDEX idx_document_recipients_document ON document_recipients(document_id);
      CREATE INDEX idx_document_recipients_email ON document_recipients(email);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS document_bundle_items CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS document_bundles CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS document_versions CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS document_recipients CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS documents CASCADE;`);
  }
}
