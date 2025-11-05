# PandaDoc Clone - Comprehensive SaaS Platform Specification

## Executive Summary

This document provides a complete technical specification for building a modern document management and e-signature SaaS platform that replicates PandaDoc's functionality with a glassmorphism design aesthetic. The platform will support document creation, e-signatures, CPQ, integrations, approvals, forms, payments, and enterprise-grade security.

**Key Differentiators:**
- Modern glassmorphism UI with frosted glass effects
- Equal desktop and mobile experience
- Scalable microservices architecture
- Comprehensive API-first design
- Real-time collaboration and webhooks

---

## 1. Technology Stack Recommendations

### Frontend Stack ⭐ **RECOMMENDED**

**Next.js 14+ with TypeScript**
- **Why Next.js over React**: Server-side rendering for better SEO, API routes for BFF pattern, optimal performance, built-in optimization
- **TypeScript**: Type safety critical for complex document workflows
- **Material-UI (MUI) v5+**: Mature component library with excellent theming capabilities for glassmorphism
- **Additional Libraries**:
  - `framer-motion`: Smooth animations and transitions
  - `react-query` (TanStack Query): Server state management
  - `zustand` or `jotai`: Client state management (lightweight)
  - `fabric.js` or `pdfjs-dist`: Document rendering and editing
  - `slate.js` or `tiptap`: Rich text editor for document content
  - `react-hook-form` + `zod`: Form handling with validation
  - `date-fns`: Date handling
  - `recharts`: Analytics and reporting

### Backend Stack

**Node.js + NestJS (TypeScript)**
- **NestJS**: Enterprise-grade framework with dependency injection, modular architecture
- **PostgreSQL**: Primary relational database (document metadata, users, permissions)
- **MongoDB**: Document storage for flexible JSON schemas (templates, form responses)
- **Redis**: Caching, session management, real-time features, job queues
- **Elasticsearch**: Full-text search for documents and templates
- **RabbitMQ/Bull**: Message queue for async operations (webhooks, notifications)
- **Additional Libraries**:
  - `prisma`: Type-safe ORM for PostgreSQL
  - `mongoose`: MongoDB ODM
  - `passport.js`: Authentication strategies
  - `@nestjs/jwt`: JWT handling
  - `node-saml`: SAML 2.0 SSO implementation
  - `stripe`, `paypal-rest-sdk`: Payment integrations
  - `nodemailer`: Email sending
  - `pdf-lib`: PDF generation and manipulation
  - `docx`: Word document generation
  - `handlebars`: Template rendering

### Storage & CDN

- **AWS S3** or **Google Cloud Storage**: Document and file storage
- **CloudFront** or **Cloudflare**: CDN for global document delivery
- **Amazon Textract** or **Google Document AI**: OCR and document parsing

### Infrastructure

- **AWS** or **Google Cloud Platform** (recommended: AWS for ecosystem)
- **Docker**: Containerization
- **Kubernetes**: Orchestration for production
- **Terraform**: Infrastructure as Code
- **GitHub Actions** or **GitLab CI**: CI/CD pipelines

### Monitoring & Observability

- **DataDog** or **New Relic**: APM and monitoring
- **Sentry**: Error tracking
- **CloudWatch** or **Stackdriver**: Logs and metrics
- **Grafana + Prometheus**: Custom dashboards

### Security & Compliance

- **AWS KMS** or **Google Cloud KMS**: Encryption key management
- **Vault**: Secrets management
- **AWS WAF**: Web application firewall
- **Cloudflare**: DDoS protection

---

## 2. System Architecture

### High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         CDN (CloudFront)                         │
│                    (Static Assets, Documents)                    │
└────────────────────────────┬────────────────────────────────────┘
                             │
┌────────────────────────────┴────────────────────────────────────┐
│                        Load Balancer (ALB)                       │
└────────────────────────────┬────────────────────────────────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
┌───────▼────────┐  ┌────────▼────────┐  ┌───────▼────────┐
│  Next.js App   │  │  API Gateway    │  │  WebSocket     │
│  (Frontend)    │  │  (BFF Layer)    │  │  Server        │
└───────┬────────┘  └────────┬────────┘  └───────┬────────┘
        │                    │                    │
        └────────────────────┼────────────────────┘
                             │
┌────────────────────────────┴────────────────────────────────────┐
│                     Microservices Layer                          │
├──────────────┬──────────────┬──────────────┬───────────────────┤
│ Auth Service │ Doc Service  │ User Service │ Template Service  │
├──────────────┼──────────────┼──────────────┼───────────────────┤
│ Sign Service │ CPQ Service  │ Form Service │ Payment Service   │
├──────────────┼──────────────┼──────────────┼───────────────────┤
│Approval Svc  │Integration   │Analytics Svc │ Notification Svc  │
│              │Service       │              │                   │
└──────────────┴──────────────┴──────────────┴───────────────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
┌───────▼────────┐  ┌────────▼────────┐  ┌───────▼────────┐
│  PostgreSQL    │  │   MongoDB       │  │   Redis        │
│  (Relational)  │  │  (Documents)    │  │  (Cache/Jobs)  │
└────────────────┘  └─────────────────┘  └────────────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
┌───────▼────────┐  ┌────────▼────────┐  ┌───────▼────────┐
│      S3        │  │ Elasticsearch   │  │   RabbitMQ     │
│  (File Store)  │  │   (Search)      │  │ (Message Queue)│
└────────────────┘  └─────────────────┘  └────────────────┘
```

### Microservices Breakdown

#### 1. **Authentication Service**
- User authentication (email/password, OAuth, SAML 2.0)
- JWT token generation and validation
- Session management
- SSO integration (Okta, OneLogin, Google, Azure AD)
- Password reset, MFA

#### 2. **User Service**
- User profile management
- Workspace management
- Role-based access control (RBAC)
- Team and user invitations
- User preferences and settings

#### 3. **Document Service**
- Document CRUD operations
- Document versioning and history
- Document status management (draft, sent, viewed, completed)
- Document bundling
- Content locking
- Document analytics and tracking

#### 4. **Template Service**
- Template CRUD operations
- Template versioning
- Content library management
- Template sharing across workspaces
- Field definitions (signatures, text, checkboxes, etc.)
- Variable/merge tag management
- Smart content (conditional blocks)

#### 5. **Signature Service**
- E-signature workflow orchestration
- Recipient management and signing order
- Signature certificate generation
- Audit trail creation
- QES (Qualified Electronic Signature) integration
- In-person signing support
- RON (Remote Online Notarization) integration

#### 6. **CPQ Service**
- Product catalog management
- Pricing table generation
- Quote builder logic
- Discount, fee, and tax calculations
- Multi-currency support
- CRM product mapping
- Bundle management

#### 7. **Form Service**
- Form creation and publishing
- Form submission handling
- Smart Forms conditional logic
- Response tracking and management
- Form analytics
- Auto-numbering

#### 8. **Payment Service**
- Payment gateway integration (Stripe, PayPal, Square, etc.)
- One-time payment processing
- Recurring payment management
- Installment scheduling
- Payment status tracking
- Refund handling

#### 9. **Approval Service**
- Approval workflow engine
- Conditional approval rules
- Multi-stage approval chains
- Approval notifications
- Approval history and audit

#### 10. **Integration Service**
- CRM integrations (Salesforce, HubSpot, Pipedrive, Dynamics)
- Cloud storage integrations (Google Drive, Dropbox, OneDrive)
- Productivity integrations (Slack, Teams)
- Zapier integration
- Generic OAuth 2.0 connector
- Webhook management and delivery

#### 11. **Notification Service**
- Email notifications and reminders
- SMS notifications
- In-app notifications
- Auto-reminder scheduling
- Localization support

#### 12. **Analytics Service**
- Document activity tracking
- Custom report generation
- Dashboard data aggregation
- Real-time status updates
- Business intelligence data export

#### 13. **File Storage Service**
- Upload/download handling
- File encryption
- CDN integration
- PDF generation and conversion
- Document watermarking

---

## 3. Database Design

### PostgreSQL Schema (Relational Data)

#### Users & Workspaces

```sql
-- Workspaces (multi-tenant architecture)
CREATE TABLE workspaces (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,

    -- Branding
    logo_url TEXT,
    primary_color VARCHAR(7),
    secondary_color VARCHAR(7),
    custom_domain VARCHAR(255),

    -- Settings
    default_locale VARCHAR(10) DEFAULT 'en-US',
    timezone VARCHAR(50) DEFAULT 'UTC',

    -- SSO Configuration
    sso_enabled BOOLEAN DEFAULT false,
    saml_metadata_url TEXT,
    saml_entity_id TEXT,

    -- Subscription
    plan_type VARCHAR(50) NOT NULL, -- free, business, enterprise
    subscription_status VARCHAR(20), -- active, trial, cancelled
    trial_ends_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Users
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255), -- null for SSO users
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    avatar_url TEXT,

    -- Authentication
    email_verified BOOLEAN DEFAULT false,
    mfa_enabled BOOLEAN DEFAULT false,
    mfa_secret VARCHAR(255),

    -- Status
    status VARCHAR(20) DEFAULT 'active', -- active, suspended, deleted
    last_login_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Workspace Members (junction table with roles)
CREATE TABLE workspace_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL, -- owner, admin, manager, member

    -- Permissions (granular overrides)
    permissions JSONB, -- {can_manage_approvals: true, can_host_in_person_signing: false, ...}

    invited_by UUID REFERENCES users(id),
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(workspace_id, user_id)
);

CREATE INDEX idx_workspace_members_workspace ON workspace_members(workspace_id);
CREATE INDEX idx_workspace_members_user ON workspace_members(user_id);
```

#### Templates & Documents

```sql
-- Templates
CREATE TABLE templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    created_by UUID REFERENCES users(id),

    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    tags TEXT[], -- array of tags

    -- Content (stored as JSON for flexibility)
    content JSONB NOT NULL, -- document structure, fields, blocks

    -- Settings
    is_shared BOOLEAN DEFAULT false, -- shared across workspaces
    is_public BOOLEAN DEFAULT false,

    -- Version control
    version INTEGER DEFAULT 1,
    parent_template_id UUID REFERENCES templates(id), -- for versioning

    -- Usage stats
    usage_count INTEGER DEFAULT 0,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_templates_workspace ON templates(workspace_id);
CREATE INDEX idx_templates_category ON templates(category);

-- Documents
CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    created_by UUID REFERENCES users(id),
    template_id UUID REFERENCES templates(id),

    name VARCHAR(255) NOT NULL,

    -- Status workflow
    status VARCHAR(50) DEFAULT 'draft',
    -- draft, sent, viewed, completed, declined, expired, voided

    -- Content reference (actual content in MongoDB for flexibility)
    content_ref VARCHAR(255), -- MongoDB document ID

    -- PDF storage
    pdf_url TEXT,
    pdf_generated_at TIMESTAMP,

    -- Metadata
    metadata JSONB, -- custom fields, CRM data, etc.

    -- Security
    access_code VARCHAR(50),
    require_id_check BOOLEAN DEFAULT false,

    -- Expiration
    expires_at TIMESTAMP,

    -- Completion
    completed_at TIMESTAMP,
    completed_by UUID REFERENCES users(id),

    -- Analytics
    view_count INTEGER DEFAULT 0,
    last_viewed_at TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_documents_workspace ON documents(workspace_id);
CREATE INDEX idx_documents_status ON documents(status);
CREATE INDEX idx_documents_created_by ON documents(created_by);

-- Document Versions
CREATE TABLE document_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    version_number INTEGER NOT NULL,
    content_ref VARCHAR(255), -- MongoDB reference
    created_by UUID REFERENCES users(id),
    change_description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(document_id, version_number)
);

-- Document Recipients
CREATE TABLE document_recipients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,

    -- Recipient info
    email VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    role VARCHAR(50) NOT NULL, -- signer, approver, cc, viewer

    -- Signing order
    signing_order INTEGER DEFAULT 0,

    -- Status
    status VARCHAR(50) DEFAULT 'pending',
    -- pending, sent, viewed, completed, declined

    -- Authentication
    access_code VARCHAR(50),
    require_id_check BOOLEAN DEFAULT false,

    -- Tracking
    sent_at TIMESTAMP,
    viewed_at TIMESTAMP,
    completed_at TIMESTAMP,
    declined_at TIMESTAMP,
    decline_reason TEXT,

    -- Signature data
    signature_data JSONB, -- signature image, IP, timestamp, etc.

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_document_recipients_document ON document_recipients(document_id);
CREATE INDEX idx_document_recipients_email ON document_recipients(email);

-- Document Bundles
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

CREATE TABLE document_bundle_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bundle_id UUID REFERENCES document_bundles(id) ON DELETE CASCADE,
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    order_index INTEGER NOT NULL,

    UNIQUE(bundle_id, document_id)
);
```

#### CPQ (Catalog, Pricing, Quotes)

```sql
-- Product Catalog
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,

    sku VARCHAR(100) NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,

    -- Pricing
    price DECIMAL(15, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',

    -- Pricing type
    pricing_type VARCHAR(50) DEFAULT 'one_time',
    -- one_time, recurring, usage_based

    -- Recurring details
    billing_interval VARCHAR(20), -- monthly, yearly, quarterly
    billing_interval_count INTEGER DEFAULT 1,

    -- Margins
    cost DECIMAL(15, 2),

    -- Media
    image_url TEXT,

    -- Custom fields
    custom_fields JSONB,

    -- Status
    is_active BOOLEAN DEFAULT true,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(workspace_id, sku)
);

CREATE INDEX idx_products_workspace ON products(workspace_id);

-- Pricing Tables (embedded in documents)
CREATE TABLE pricing_tables (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,

    -- Configuration
    config JSONB NOT NULL,
    -- {sections, columns, show_images, show_totals, etc.}

    -- Totals
    subtotal DECIMAL(15, 2),
    discount DECIMAL(15, 2),
    tax DECIMAL(15, 2),
    total DECIMAL(15, 2),
    currency VARCHAR(3) DEFAULT 'USD',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Pricing Table Line Items
CREATE TABLE pricing_table_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pricing_table_id UUID REFERENCES pricing_tables(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id),

    -- Item details
    name VARCHAR(255) NOT NULL,
    description TEXT,
    quantity DECIMAL(10, 2) DEFAULT 1,
    unit_price DECIMAL(15, 2) NOT NULL,
    discount_percent DECIMAL(5, 2) DEFAULT 0,
    discount_amount DECIMAL(15, 2) DEFAULT 0,
    tax_percent DECIMAL(5, 2) DEFAULT 0,

    -- Calculated
    line_total DECIMAL(15, 2) NOT NULL,

    -- Display
    order_index INTEGER NOT NULL,
    section VARCHAR(100),

    -- Custom
    custom_fields JSONB,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Quote Bundles (Enterprise)
CREATE TABLE quote_bundles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,

    name VARCHAR(255) NOT NULL,
    description TEXT,

    -- Bundle config
    config JSONB, -- locked columns, recipient options, etc.

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE quote_bundle_products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bundle_id UUID REFERENCES quote_bundles(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,

    quantity DECIMAL(10, 2) DEFAULT 1,
    discount_percent DECIMAL(5, 2) DEFAULT 0,

    UNIQUE(bundle_id, product_id)
);
```

#### Approvals

```sql
-- Approval Workflows
CREATE TABLE approval_workflows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    created_by UUID REFERENCES users(id),

    name VARCHAR(255) NOT NULL,
    description TEXT,

    -- Conditions (when this workflow triggers)
    conditions JSONB,
    -- {document_value: {min: 10000}, discount_percent: {max: 20}, variables: {...}}

    is_active BOOLEAN DEFAULT true,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Approval Workflow Steps
CREATE TABLE approval_workflow_steps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workflow_id UUID REFERENCES approval_workflows(id) ON DELETE CASCADE,

    step_order INTEGER NOT NULL,
    approver_id UUID REFERENCES users(id),
    approver_role VARCHAR(50), -- can specify role instead of specific user

    -- Conditional step
    conditions JSONB, -- step-specific conditions

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(workflow_id, step_order)
);

-- Document Approvals
CREATE TABLE document_approvals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    workflow_id UUID REFERENCES approval_workflows(id),

    status VARCHAR(50) DEFAULT 'pending',
    -- pending, approved, rejected, cancelled

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Approval Steps (instances)
CREATE TABLE approval_step_instances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    approval_id UUID REFERENCES document_approvals(id) ON DELETE CASCADE,
    step_id UUID REFERENCES approval_workflow_steps(id),
    approver_id UUID REFERENCES users(id) NOT NULL,

    step_order INTEGER NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    -- pending, approved, rejected, skipped

    -- Decision
    decision_at TIMESTAMP,
    decision_note TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_approval_step_instances_approval ON approval_step_instances(approval_id);
```

#### Forms

```sql
-- Forms
CREATE TABLE forms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    created_by UUID REFERENCES users(id),
    template_id UUID REFERENCES templates(id),

    name VARCHAR(255) NOT NULL,
    description TEXT,

    -- Form configuration
    config JSONB NOT NULL,
    -- {fields, signing_order, auto_numbering, conditional_logic, etc.}

    -- Publishing
    is_published BOOLEAN DEFAULT false,
    public_url VARCHAR(255) UNIQUE,

    -- Settings
    allow_multiple_submissions BOOLEAN DEFAULT true,
    require_authentication BOOLEAN DEFAULT false,
    redirect_url TEXT,
    custom_thank_you_message TEXT,

    -- Analytics
    view_count INTEGER DEFAULT 0,
    submission_count INTEGER DEFAULT 0,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_forms_workspace ON forms(workspace_id);
CREATE INDEX idx_forms_public_url ON forms(public_url);

-- Form Submissions
CREATE TABLE form_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    form_id UUID REFERENCES forms(id) ON DELETE CASCADE,

    -- Submitter info
    submitter_email VARCHAR(255),
    submitter_name VARCHAR(255),
    submitter_ip VARCHAR(45),

    -- Submission data (stored in MongoDB for flexibility)
    data_ref VARCHAR(255), -- MongoDB reference

    -- Status
    status VARCHAR(50) DEFAULT 'submitted',
    -- submitted, processing, completed, failed

    -- Generated documents
    document_ids UUID[], -- array of generated document IDs

    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP
);

CREATE INDEX idx_form_submissions_form ON form_submissions(form_id);
```

#### Payments

```sql
-- Payment Configurations
CREATE TABLE payment_configurations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,

    gateway VARCHAR(50) NOT NULL,
    -- stripe, paypal, square, quickbooks, authorize_net

    -- Gateway credentials (encrypted)
    credentials_encrypted BYTEA NOT NULL,

    is_active BOOLEAN DEFAULT true,
    is_test_mode BOOLEAN DEFAULT false,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Payment Requests (attached to documents/forms)
CREATE TABLE payment_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    document_id UUID REFERENCES documents(id),
    form_id UUID REFERENCES forms(id),

    gateway VARCHAR(50) NOT NULL,

    -- Amount
    amount DECIMAL(15, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',

    -- Payment type
    payment_type VARCHAR(50) DEFAULT 'one_time',
    -- one_time, installment, recurring

    -- Installment details
    installment_count INTEGER,
    installment_interval VARCHAR(20), -- daily, weekly, monthly

    -- Recurring details
    recurring_interval VARCHAR(20),
    recurring_interval_count INTEGER,

    -- Status
    status VARCHAR(50) DEFAULT 'pending',
    -- pending, processing, completed, failed, refunded

    -- Gateway reference
    gateway_payment_id VARCHAR(255),
    gateway_customer_id VARCHAR(255),

    -- Metadata
    metadata JSONB,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CHECK (document_id IS NOT NULL OR form_id IS NOT NULL)
);

-- Payment Transactions
CREATE TABLE payment_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payment_request_id UUID REFERENCES payment_requests(id) ON DELETE CASCADE,

    transaction_type VARCHAR(50) NOT NULL,
    -- charge, refund, installment_payment

    amount DECIMAL(15, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',

    status VARCHAR(50) DEFAULT 'pending',
    -- pending, succeeded, failed

    gateway_transaction_id VARCHAR(255),
    gateway_response JSONB,

    error_message TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_payment_transactions_request ON payment_transactions(payment_request_id);
```

#### Integrations

```sql
-- Integration Connections
CREATE TABLE integration_connections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,

    integration_type VARCHAR(100) NOT NULL,
    -- salesforce, hubspot, pipedrive, dynamics, gdrive, dropbox, slack, teams

    -- OAuth tokens (encrypted)
    access_token_encrypted BYTEA,
    refresh_token_encrypted BYTEA,
    token_expires_at TIMESTAMP,

    -- Connection metadata
    metadata JSONB, -- instance URL, user info, etc.

    is_active BOOLEAN DEFAULT true,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- CRM Field Mappings
CREATE TABLE crm_field_mappings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    connection_id UUID REFERENCES integration_connections(id) ON DELETE CASCADE,

    -- Mapping config
    document_field VARCHAR(255) NOT NULL,
    crm_object VARCHAR(100) NOT NULL, -- deal, contact, product, etc.
    crm_field VARCHAR(255) NOT NULL,

    -- Sync direction
    sync_direction VARCHAR(20) DEFAULT 'bidirectional',
    -- to_crm, from_crm, bidirectional

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Webhooks
CREATE TABLE webhooks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,

    url TEXT NOT NULL,
    secret VARCHAR(255), -- for signature verification

    -- Events to subscribe to
    events TEXT[] NOT NULL,
    -- ['document.sent', 'document.completed', 'recipient.signed', etc.]

    is_active BOOLEAN DEFAULT true,

    -- Delivery settings
    max_retries INTEGER DEFAULT 3,
    retry_delay_seconds INTEGER DEFAULT 60,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Webhook Deliveries (for logging)
CREATE TABLE webhook_deliveries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    webhook_id UUID REFERENCES webhooks(id) ON DELETE CASCADE,

    event_type VARCHAR(100) NOT NULL,
    payload JSONB NOT NULL,

    -- Delivery status
    status VARCHAR(50) DEFAULT 'pending',
    -- pending, success, failed

    attempts INTEGER DEFAULT 0,
    last_attempt_at TIMESTAMP,

    -- Response
    response_status_code INTEGER,
    response_body TEXT,
    error_message TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_webhook_deliveries_webhook ON webhook_deliveries(webhook_id);
CREATE INDEX idx_webhook_deliveries_status ON webhook_deliveries(status);
```

#### Analytics & Audit

```sql
-- Activity Log (audit trail)
CREATE TABLE activity_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id),

    -- Activity details
    entity_type VARCHAR(50) NOT NULL, -- document, template, user, etc.
    entity_id UUID NOT NULL,
    action VARCHAR(100) NOT NULL, -- created, updated, viewed, signed, etc.

    -- Context
    ip_address VARCHAR(45),
    user_agent TEXT,
    metadata JSONB,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_activity_log_workspace ON activity_log(workspace_id);
CREATE INDEX idx_activity_log_entity ON activity_log(entity_type, entity_id);
CREATE INDEX idx_activity_log_created_at ON activity_log(created_at);

-- Signature Certificates (for compliance)
CREATE TABLE signature_certificates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    recipient_id UUID REFERENCES document_recipients(id),

    certificate_data JSONB NOT NULL,
    -- {signer_name, email, ip, timestamp, signature_hash, etc.}

    -- PDF certificate
    certificate_pdf_url TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_signature_certificates_document ON signature_certificates(document_id);
```

### MongoDB Schema (Flexible Document Data)

MongoDB is used for storing flexible, nested document content that doesn't fit well in relational tables.

#### Document Content Collection

```javascript
// documents_content collection
{
  _id: ObjectId("..."),
  documentId: "uuid-from-postgres",
  version: 1,

  // Document structure
  content: {
    pages: [
      {
        pageNumber: 1,
        width: 816,  // points
        height: 1056, // points (letter size)
        elements: [
          {
            id: "elem-1",
            type: "text",
            content: "This is a sample contract...",
            x: 50,
            y: 100,
            width: 716,
            height: 200,
            style: {
              fontSize: 12,
              fontFamily: "Arial",
              color: "#000000",
              lineHeight: 1.5
            }
          },
          {
            id: "elem-2",
            type: "image",
            url: "https://cdn.example.com/image.png",
            x: 50,
            y: 350,
            width: 200,
            height: 150
          },
          {
            id: "elem-3",
            type: "field",
            fieldType: "signature",
            recipientId: "uuid",
            x: 50,
            y: 550,
            width: 200,
            height: 60,
            required: true,
            placeholder: "Sign here"
          },
          {
            id: "elem-4",
            type: "field",
            fieldType: "date",
            recipientId: "uuid",
            x: 300,
            y: 550,
            width: 150,
            height: 30,
            required: true,
            format: "MM/DD/YYYY",
            autoFill: true
          },
          {
            id: "elem-5",
            type: "field",
            fieldType: "text",
            recipientId: "uuid",
            x: 50,
            y: 650,
            width: 300,
            height: 30,
            required: false,
            placeholder: "Enter your company name",
            validation: {
              minLength: 3,
              maxLength: 100
            }
          },
          {
            id: "elem-6",
            type: "field",
            fieldType: "checkbox",
            recipientId: "uuid",
            x: 50,
            y: 700,
            width: 20,
            height: 20,
            required: true,
            label: "I agree to the terms",
            // Conditional logic
            conditionalRules: [
              {
                condition: "field-5 != ''",
                action: "show"
              }
            ]
          },
          {
            id: "elem-7",
            type: "variable",
            variableName: "client_name",
            content: "{{client_name}}",
            x: 50,
            y: 750,
            width: 200,
            height: 30
          },
          {
            id: "elem-8",
            type: "smart_content",
            contentBlocks: [
              {
                id: "block-1",
                condition: "{{product_type}} == 'software'",
                content: "Software-specific terms..."
              },
              {
                id: "block-2",
                condition: "{{product_type}} == 'hardware'",
                content: "Hardware-specific terms..."
              }
            ],
            x: 50,
            y: 800,
            width: 716,
            height: 200
          }
        ]
      },
      {
        pageNumber: 2,
        // ... more pages
      }
    ],

    // Variables/merge fields
    variables: {
      client_name: {
        type: "text",
        default: "",
        source: "manual" // or "crm"
      },
      product_type: {
        type: "select",
        options: ["software", "hardware", "service"],
        default: "software"
      },
      contract_date: {
        type: "date",
        default: "{{today}}",
        format: "MM/DD/YYYY"
      }
    },

    // Smart content rules
    smartContentRules: [
      {
        blockId: "elem-8",
        conditions: [
          {
            variable: "product_type",
            operator: "equals",
            value: "software"
          }
        ]
      }
    ]
  },

  // Filled data (for sent documents)
  filledData: {
    variables: {
      client_name: "Acme Corp",
      product_type: "software",
      contract_date: "12/01/2024"
    },
    fields: {
      "elem-3": {
        type: "signature",
        value: "data:image/png;base64,...",
        signedAt: ISODate("2024-12-01T15:30:00Z"),
        ipAddress: "192.168.1.1"
      },
      "elem-5": {
        type: "text",
        value: "Acme Corporation Inc."
      }
    }
  },

  createdAt: ISODate("2024-12-01T10:00:00Z"),
  updatedAt: ISODate("2024-12-01T15:30:00Z")
}
```

#### Template Content Collection

```javascript
// templates_content collection
{
  _id: ObjectId("..."),
  templateId: "uuid-from-postgres",

  // Similar structure to document content
  content: {
    pages: [...],
    variables: {...},
    smartContentRules: [...]
  },

  // Content blocks library
  contentBlocks: [
    {
      id: "block-1",
      name: "Standard NDA Clause",
      category: "legal",
      content: "The parties agree that...",
      variables: ["party1_name", "party2_name"]
    }
  ],

  createdAt: ISODate("2024-12-01T10:00:00Z"),
  updatedAt: ISODate("2024-12-01T10:00:00Z")
}
```

#### Form Submission Data Collection

```javascript
// form_submissions_data collection
{
  _id: ObjectId("..."),
  submissionId: "uuid-from-postgres",
  formId: "uuid-from-postgres",

  // Form responses
  responses: {
    "field-1": {
      type: "text",
      value: "John Doe"
    },
    "field-2": {
      type: "email",
      value: "john@example.com"
    },
    "field-3": {
      type: "signature",
      value: "data:image/png;base64,...",
      signedAt: ISODate("2024-12-01T15:30:00Z")
    },
    "field-4": {
      type: "file",
      files: [
        {
          name: "document.pdf",
          url: "https://cdn.example.com/uploads/document.pdf",
          size: 102400,
          mimeType: "application/pdf"
        }
      ]
    }
  },

  // Conditional logic evaluation results
  conditionalLogicResults: {
    "rule-1": {
      condition: "field-2 contains '@company.com'",
      result: true,
      action: "show_field-5"
    }
  },

  submittedAt: ISODate("2024-12-01T15:30:00Z")
}
```

---

## 4. API Specifications

### API Architecture

**RESTful API** with optional **GraphQL** for complex queries.

#### Base URL Structure

```
https://api.yourdomain.com/v1/{resource}
```

#### Authentication

**JWT Bearer Token** for API authentication:

```http
Authorization: Bearer {access_token}
```

#### API Key Authentication (for server-to-server)

```http
X-API-Key: {api_key}
```

### Core API Endpoints

#### 1. Authentication Endpoints

```http
POST /v1/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "first_name": "John",
  "last_name": "Doe",
  "workspace_name": "Acme Corp"
}

Response 201:
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "first_name": "John",
    "last_name": "Doe"
  },
  "workspace": {
    "id": "uuid",
    "name": "Acme Corp",
    "slug": "acme-corp"
  },
  "tokens": {
    "access_token": "jwt...",
    "refresh_token": "jwt...",
    "expires_in": 3600
  }
}
```

```http
POST /v1/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}

Response 200:
{
  "tokens": {
    "access_token": "jwt...",
    "refresh_token": "jwt...",
    "expires_in": 3600
  },
  "user": {...}
}
```

```http
POST /v1/auth/refresh
Content-Type: application/json

{
  "refresh_token": "jwt..."
}

Response 200:
{
  "access_token": "jwt...",
  "expires_in": 3600
}
```

```http
POST /v1/auth/sso/saml
Content-Type: application/json

{
  "workspace_slug": "acme-corp",
  "saml_response": "base64-encoded-saml-response"
}

Response 200:
{
  "tokens": {...},
  "user": {...}
}
```

#### 2. User & Workspace Endpoints

```http
GET /v1/workspaces/{workspace_id}
Authorization: Bearer {token}

Response 200:
{
  "id": "uuid",
  "name": "Acme Corp",
  "slug": "acme-corp",
  "logo_url": "https://...",
  "plan_type": "business",
  "members_count": 15,
  "settings": {
    "default_locale": "en-US",
    "timezone": "America/New_York",
    "sso_enabled": true
  }
}
```

```http
GET /v1/workspaces/{workspace_id}/members
Authorization: Bearer {token}

Response 200:
{
  "members": [
    {
      "id": "uuid",
      "user": {
        "id": "uuid",
        "email": "user@example.com",
        "first_name": "John",
        "last_name": "Doe",
        "avatar_url": "https://..."
      },
      "role": "admin",
      "permissions": {
        "can_manage_approvals": true,
        "can_host_in_person_signing": true
      },
      "joined_at": "2024-01-15T10:00:00Z"
    }
  ],
  "pagination": {
    "total": 15,
    "page": 1,
    "per_page": 20
  }
}
```

```http
POST /v1/workspaces/{workspace_id}/members
Authorization: Bearer {token}
Content-Type: application/json

{
  "email": "newuser@example.com",
  "role": "member",
  "permissions": {
    "can_manage_approvals": false
  }
}

Response 201:
{
  "invitation": {
    "id": "uuid",
    "email": "newuser@example.com",
    "role": "member",
    "invited_by": "uuid",
    "expires_at": "2024-12-08T10:00:00Z"
  }
}
```

```http
PATCH /v1/workspaces/{workspace_id}/members/{member_id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "role": "manager",
  "permissions": {
    "can_manage_approvals": true
  }
}

Response 200:
{
  "member": {...}
}
```

#### 3. Document Endpoints

```http
POST /v1/documents
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Sales Agreement - Acme Corp",
  "template_id": "uuid", // optional
  "content": {
    // document structure (if not using template)
  },
  "variables": {
    "client_name": "Acme Corp",
    "contract_date": "2024-12-01"
  },
  "metadata": {
    "deal_id": "12345",
    "crm_type": "salesforce"
  }
}

Response 201:
{
  "document": {
    "id": "uuid",
    "name": "Sales Agreement - Acme Corp",
    "status": "draft",
    "created_at": "2024-12-01T10:00:00Z",
    "pdf_url": null
  }
}
```

```http
GET /v1/documents/{document_id}
Authorization: Bearer {token}

Response 200:
{
  "document": {
    "id": "uuid",
    "name": "Sales Agreement - Acme Corp",
    "status": "sent",
    "content": {...},
    "variables": {...},
    "recipients": [
      {
        "id": "uuid",
        "email": "client@acme.com",
        "role": "signer",
        "status": "pending",
        "signing_order": 1
      }
    ],
    "created_at": "2024-12-01T10:00:00Z",
    "sent_at": "2024-12-01T11:00:00Z",
    "pdf_url": "https://cdn.example.com/documents/..."
  }
}
```

```http
PATCH /v1/documents/{document_id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Updated Agreement",
  "variables": {
    "client_name": "Acme Corporation"
  }
}

Response 200:
{
  "document": {...}
}
```

```http
POST /v1/documents/{document_id}/send
Authorization: Bearer {token}
Content-Type: application/json

{
  "recipients": [
    {
      "email": "client@acme.com",
      "first_name": "Jane",
      "last_name": "Doe",
      "role": "signer",
      "signing_order": 1
    },
    {
      "email": "manager@example.com",
      "role": "approver",
      "signing_order": 0
    }
  ],
  "subject": "Please review and sign",
  "message": "Hi Jane, please review and sign this agreement.",
  "settings": {
    "expiration_days": 30,
    "reminder_enabled": true,
    "reminder_interval_days": 3
  }
}

Response 200:
{
  "document": {
    "id": "uuid",
    "status": "sent",
    "sent_at": "2024-12-01T12:00:00Z",
    "expires_at": "2024-12-31T12:00:00Z"
  }
}
```

```http
DELETE /v1/documents/{document_id}
Authorization: Bearer {token}

Response 204: No Content
```

```http
GET /v1/documents
Authorization: Bearer {token}
Query Parameters:
  - status: draft,sent,completed (filter by status)
  - created_after: 2024-01-01 (filter by date)
  - created_before: 2024-12-31
  - search: "Acme" (search by name)
  - page: 1
  - per_page: 20

Response 200:
{
  "documents": [
    {
      "id": "uuid",
      "name": "Sales Agreement",
      "status": "completed",
      "created_at": "2024-12-01T10:00:00Z",
      "completed_at": "2024-12-05T14:30:00Z"
    }
  ],
  "pagination": {
    "total": 150,
    "page": 1,
    "per_page": 20,
    "total_pages": 8
  }
}
```

#### 4. Template Endpoints

```http
POST /v1/templates
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Standard Sales Agreement",
  "description": "Template for all sales agreements",
  "category": "sales",
  "tags": ["sales", "agreement"],
  "content": {
    "pages": [...],
    "variables": {...}
  },
  "is_shared": false
}

Response 201:
{
  "template": {
    "id": "uuid",
    "name": "Standard Sales Agreement",
    "version": 1,
    "created_at": "2024-12-01T10:00:00Z"
  }
}
```

```http
GET /v1/templates/{template_id}
Authorization: Bearer {token}

Response 200:
{
  "template": {
    "id": "uuid",
    "name": "Standard Sales Agreement",
    "content": {...},
    "variables": {...},
    "usage_count": 45
  }
}
```

```http
POST /v1/templates/{template_id}/duplicate
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Custom Sales Agreement"
}

Response 201:
{
  "template": {
    "id": "new-uuid",
    "name": "Custom Sales Agreement",
    "parent_template_id": "original-uuid"
  }
}
```

#### 5. Signature Endpoints

```http
GET /v1/documents/{document_id}/recipients
Authorization: Bearer {token}

Response 200:
{
  "recipients": [
    {
      "id": "uuid",
      "email": "client@acme.com",
      "role": "signer",
      "status": "completed",
      "signed_at": "2024-12-05T14:30:00Z",
      "signature_certificate_url": "https://..."
    }
  ]
}
```

```http
POST /v1/documents/{document_id}/sign
Authorization: Bearer {token} or access via signing link
Content-Type: application/json

{
  "recipient_id": "uuid",
  "fields": {
    "signature-field-1": {
      "type": "signature",
      "value": "data:image/png;base64,..."
    },
    "date-field-1": {
      "type": "date",
      "value": "2024-12-05"
    },
    "text-field-1": {
      "type": "text",
      "value": "Acme Corporation"
    }
  }
}

Response 200:
{
  "recipient": {
    "id": "uuid",
    "status": "completed",
    "signed_at": "2024-12-05T14:30:00Z"
  },
  "document": {
    "id": "uuid",
    "status": "completed", // if all recipients signed
    "pdf_url": "https://cdn.example.com/documents/signed.pdf"
  }
}
```

```http
POST /v1/documents/{document_id}/remind
Authorization: Bearer {token}
Content-Type: application/json

{
  "recipient_ids": ["uuid1", "uuid2"]
}

Response 200:
{
  "reminded": 2,
  "recipients": [...]
}
```

#### 6. CPQ Endpoints

```http
POST /v1/products
Authorization: Bearer {token}
Content-Type: application/json

{
  "sku": "PROD-001",
  "name": "Enterprise Software License",
  "description": "Annual license",
  "price": 9999.00,
  "currency": "USD",
  "pricing_type": "recurring",
  "billing_interval": "yearly",
  "cost": 2000.00,
  "image_url": "https://...",
  "custom_fields": {
    "category": "Software",
    "vendor": "Acme"
  }
}

Response 201:
{
  "product": {
    "id": "uuid",
    "sku": "PROD-001",
    "name": "Enterprise Software License",
    "price": 9999.00
  }
}
```

```http
GET /v1/products
Authorization: Bearer {token}
Query Parameters:
  - search: "software"
  - is_active: true
  - pricing_type: recurring

Response 200:
{
  "products": [...],
  "pagination": {...}
}
```

```http
POST /v1/documents/{document_id}/pricing-tables
Authorization: Bearer {token}
Content-Type: application/json

{
  "config": {
    "show_images": true,
    "show_totals": true,
    "currency": "USD"
  },
  "items": [
    {
      "product_id": "uuid",
      "quantity": 10,
      "discount_percent": 15
    },
    {
      "product_id": "uuid2",
      "quantity": 5
    }
  ],
  "discounts": [
    {
      "type": "percentage",
      "value": 10,
      "reason": "Early bird discount"
    }
  ],
  "taxes": [
    {
      "type": "percentage",
      "value": 8.5,
      "name": "Sales Tax"
    }
  ]
}

Response 201:
{
  "pricing_table": {
    "id": "uuid",
    "subtotal": 10000.00,
    "discount": 1000.00,
    "tax": 765.00,
    "total": 9765.00,
    "currency": "USD"
  }
}
```

#### 7. Form Endpoints

```http
POST /v1/forms
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Client Intake Form",
  "description": "Collect client information",
  "template_id": "uuid", // optional
  "config": {
    "fields": [
      {
        "id": "field-1",
        "type": "text",
        "label": "Full Name",
        "required": true
      },
      {
        "id": "field-2",
        "type": "email",
        "label": "Email Address",
        "required": true
      },
      {
        "id": "field-3",
        "type": "signature",
        "label": "Signature",
        "required": true
      }
    ],
    "conditional_logic": [
      {
        "condition": "field-2 contains '@enterprise.com'",
        "action": "show_field-4"
      }
    ]
  },
  "settings": {
    "allow_multiple_submissions": true,
    "redirect_url": "https://example.com/thank-you"
  }
}

Response 201:
{
  "form": {
    "id": "uuid",
    "name": "Client Intake Form",
    "public_url": "https://forms.yourdomain.com/f/abc123",
    "is_published": false
  }
}
```

```http
POST /v1/forms/{form_id}/publish
Authorization: Bearer {token}

Response 200:
{
  "form": {
    "id": "uuid",
    "is_published": true,
    "public_url": "https://forms.yourdomain.com/f/abc123"
  }
}
```

```http
POST /v1/forms/{form_id}/submit
(Public endpoint - no auth required)
Content-Type: application/json

{
  "responses": {
    "field-1": "John Doe",
    "field-2": "john@example.com",
    "field-3": "data:image/png;base64,..."
  }
}

Response 201:
{
  "submission": {
    "id": "uuid",
    "status": "submitted",
    "submitted_at": "2024-12-05T14:30:00Z"
  }
}
```

```http
GET /v1/forms/{form_id}/submissions
Authorization: Bearer {token}

Response 200:
{
  "submissions": [
    {
      "id": "uuid",
      "submitter_email": "john@example.com",
      "status": "completed",
      "submitted_at": "2024-12-05T14:30:00Z"
    }
  ],
  "pagination": {...}
}
```

#### 8. Approval Endpoints

```http
POST /v1/approval-workflows
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "High-Value Deal Approval",
  "description": "For deals over $10,000",
  "conditions": {
    "document_value": {
      "min": 10000
    },
    "discount_percent": {
      "max": 20
    }
  },
  "steps": [
    {
      "step_order": 1,
      "approver_id": "manager-uuid",
      "conditions": null
    },
    {
      "step_order": 2,
      "approver_role": "admin",
      "conditions": {
        "discount_percent": {
          "min": 15
        }
      }
    }
  ]
}

Response 201:
{
  "workflow": {
    "id": "uuid",
    "name": "High-Value Deal Approval",
    "is_active": true
  }
}
```

```http
GET /v1/documents/{document_id}/approvals
Authorization: Bearer {token}

Response 200:
{
  "approval": {
    "id": "uuid",
    "workflow_id": "uuid",
    "status": "pending",
    "steps": [
      {
        "id": "uuid",
        "step_order": 1,
        "approver": {
          "id": "uuid",
          "name": "Jane Manager"
        },
        "status": "approved",
        "decision_at": "2024-12-05T10:00:00Z",
        "decision_note": "Looks good"
      },
      {
        "id": "uuid",
        "step_order": 2,
        "approver": {
          "id": "uuid",
          "name": "Bob Admin"
        },
        "status": "pending"
      }
    ]
  }
}
```

```http
POST /v1/approvals/{approval_id}/steps/{step_id}/approve
Authorization: Bearer {token}
Content-Type: application/json

{
  "decision_note": "Approved with conditions"
}

Response 200:
{
  "step": {
    "id": "uuid",
    "status": "approved",
    "decision_at": "2024-12-05T11:00:00Z"
  }
}
```

```http
POST /v1/approvals/{approval_id}/steps/{step_id}/reject
Authorization: Bearer {token}
Content-Type: application/json

{
  "decision_note": "Discount is too high"
}

Response 200:
{
  "step": {
    "id": "uuid",
    "status": "rejected",
    "decision_at": "2024-12-05T11:00:00Z"
  },
  "approval": {
    "status": "rejected"
  }
}
```

#### 9. Payment Endpoints

```http
POST /v1/payment-configurations
Authorization: Bearer {token}
Content-Type: application/json

{
  "gateway": "stripe",
  "credentials": {
    "publishable_key": "pk_...",
    "secret_key": "sk_..."
  },
  "is_test_mode": false
}

Response 201:
{
  "configuration": {
    "id": "uuid",
    "gateway": "stripe",
    "is_active": true
  }
}
```

```http
POST /v1/documents/{document_id}/payment-requests
Authorization: Bearer {token}
Content-Type: application/json

{
  "gateway": "stripe",
  "amount": 1500.00,
  "currency": "USD",
  "payment_type": "one_time"
}

Response 201:
{
  "payment_request": {
    "id": "uuid",
    "amount": 1500.00,
    "status": "pending",
    "payment_url": "https://..."
  }
}
```

```http
POST /v1/payment-requests/{payment_id}/process
(Called by payment gateway webhook)
Content-Type: application/json

{
  "gateway_payment_id": "pi_...",
  "status": "succeeded",
  "amount": 1500.00
}

Response 200:
{
  "transaction": {
    "id": "uuid",
    "status": "succeeded"
  }
}
```

#### 10. Integration Endpoints

```http
POST /v1/integrations/salesforce/connect
Authorization: Bearer {token}
Content-Type: application/json

{
  "code": "oauth-authorization-code",
  "redirect_uri": "https://..."
}

Response 201:
{
  "connection": {
    "id": "uuid",
    "integration_type": "salesforce",
    "is_active": true,
    "metadata": {
      "instance_url": "https://...",
      "user_id": "..."
    }
  }
}
```

```http
POST /v1/integrations/{connection_id}/field-mappings
Authorization: Bearer {token}
Content-Type: application/json

{
  "mappings": [
    {
      "document_field": "client_name",
      "crm_object": "Account",
      "crm_field": "Name",
      "sync_direction": "from_crm"
    },
    {
      "document_field": "deal_value",
      "crm_object": "Opportunity",
      "crm_field": "Amount",
      "sync_direction": "bidirectional"
    }
  ]
}

Response 201:
{
  "mappings": [...]
}
```

```http
POST /v1/webhooks
Authorization: Bearer {token}
Content-Type: application/json

{
  "url": "https://your-server.com/webhooks/pandadoc",
  "secret": "webhook-secret-123",
  "events": [
    "document.sent",
    "document.viewed",
    "document.completed",
    "recipient.signed",
    "payment.completed"
  ]
}

Response 201:
{
  "webhook": {
    "id": "uuid",
    "url": "https://your-server.com/webhooks/pandadoc",
    "is_active": true
  }
}
```

#### 11. Analytics Endpoints

```http
GET /v1/analytics/dashboard
Authorization: Bearer {token}
Query Parameters:
  - date_from: 2024-01-01
  - date_to: 2024-12-31

Response 200:
{
  "summary": {
    "total_documents": 250,
    "completed_documents": 180,
    "completion_rate": 72.0,
    "average_completion_time_hours": 48.5,
    "total_revenue": 125000.00
  },
  "documents_by_status": {
    "draft": 15,
    "sent": 30,
    "viewed": 25,
    "completed": 180
  },
  "documents_over_time": [
    {
      "date": "2024-12-01",
      "created": 10,
      "completed": 8
    }
  ]
}
```

```http
POST /v1/analytics/reports
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Q4 Sales Report",
  "report_type": "custom",
  "filters": {
    "date_from": "2024-10-01",
    "date_to": "2024-12-31",
    "status": "completed",
    "tags": ["sales"]
  },
  "fields": [
    "document.name",
    "document.completed_at",
    "document.total_value",
    "recipient.email",
    "custom_fields.deal_id"
  ]
}

Response 201:
{
  "report": {
    "id": "uuid",
    "name": "Q4 Sales Report",
    "download_url": "https://..."
  }
}
```

### Webhook Payload Examples

When events occur, webhooks are triggered with the following payload structure:

```json
{
  "id": "webhook-event-uuid",
  "event": "document.completed",
  "timestamp": "2024-12-05T14:30:00Z",
  "data": {
    "document": {
      "id": "uuid",
      "name": "Sales Agreement",
      "status": "completed",
      "workspace_id": "uuid",
      "completed_at": "2024-12-05T14:30:00Z",
      "pdf_url": "https://..."
    },
    "recipients": [
      {
        "id": "uuid",
        "email": "client@acme.com",
        "status": "completed",
        "signed_at": "2024-12-05T14:30:00Z"
      }
    ]
  }
}
```

**Webhook Events:**
- `document.created`
- `document.sent`
- `document.viewed`
- `document.completed`
- `document.declined`
- `document.expired`
- `document.voided`
- `recipient.viewed`
- `recipient.signed`
- `recipient.declined`
- `approval.pending`
- `approval.approved`
- `approval.rejected`
- `payment.initiated`
- `payment.completed`
- `payment.failed`
- `form.submitted`
- `quote.updated`

### Rate Limiting

All API endpoints are rate-limited:

**Free tier:** 100 requests/minute
**Business tier:** 500 requests/minute
**Enterprise tier:** 2000 requests/minute

Rate limit headers:
```http
X-RateLimit-Limit: 500
X-RateLimit-Remaining: 485
X-RateLimit-Reset: 1638360000
```

### Error Responses

Standard error format:

```json
{
  "error": {
    "code": "invalid_request",
    "message": "The document ID is invalid",
    "details": {
      "field": "document_id",
      "reason": "Must be a valid UUID"
    }
  }
}
```

**Error Codes:**
- `invalid_request` - Malformed request
- `authentication_failed` - Invalid credentials
- `permission_denied` - Insufficient permissions
- `not_found` - Resource not found
- `rate_limit_exceeded` - Too many requests
- `server_error` - Internal server error

---

## 5. Frontend Architecture & Glassmorphism Design

### Technology Stack

- **Next.js 14+** with App Router
- **TypeScript**
- **Material-UI (MUI) v5**
- **Framer Motion** for animations
- **TanStack Query (React Query)** for data fetching
- **Zustand** for global state

### Glassmorphism Design System

#### Color Palette

```typescript
// theme/colors.ts
export const glassColors = {
  // Base colors with transparency
  primary: {
    main: 'rgba(99, 102, 241, 0.85)', // Indigo
    light: 'rgba(129, 140, 248, 0.85)',
    dark: 'rgba(79, 70, 229, 0.85)',
    glass: 'rgba(99, 102, 241, 0.1)', // For glass effects
  },
  secondary: {
    main: 'rgba(236, 72, 153, 0.85)', // Pink
    light: 'rgba(244, 114, 182, 0.85)',
    dark: 'rgba(219, 39, 119, 0.85)',
    glass: 'rgba(236, 72, 153, 0.1)',
  },
  background: {
    default: 'rgba(15, 23, 42, 1)', // Dark slate
    paper: 'rgba(30, 41, 59, 0.6)', // Semi-transparent
    glass: 'rgba(255, 255, 255, 0.05)', // Light glass overlay
    glassDark: 'rgba(0, 0, 0, 0.2)',
  },
  text: {
    primary: 'rgba(248, 250, 252, 0.95)',
    secondary: 'rgba(203, 213, 225, 0.85)',
    disabled: 'rgba(148, 163, 184, 0.6)',
  },
  divider: 'rgba(255, 255, 255, 0.1)',

  // Glass surface colors
  glass: {
    white: 'rgba(255, 255, 255, 0.1)',
    light: 'rgba(255, 255, 255, 0.05)',
    dark: 'rgba(0, 0, 0, 0.2)',
    border: 'rgba(255, 255, 255, 0.2)',
  }
};
```

#### Glass Effects & Styles

```typescript
// theme/glassEffects.ts
export const glassEffects = {
  // Standard glass card
  card: {
    background: 'rgba(255, 255, 255, 0.05)',
    backdropFilter: 'blur(20px) saturate(180%)',
    WebkitBackdropFilter: 'blur(20px) saturate(180%)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
    borderRadius: '16px',
  },

  // Elevated glass (for modals, popovers)
  elevated: {
    background: 'rgba(255, 255, 255, 0.08)',
    backdropFilter: 'blur(30px) saturate(180%)',
    WebkitBackdropFilter: 'blur(30px) saturate(180%)',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    boxShadow: '0 16px 64px 0 rgba(0, 0, 0, 0.5)',
    borderRadius: '20px',
  },

  // Subtle glass (for backgrounds)
  subtle: {
    background: 'rgba(255, 255, 255, 0.02)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: '12px',
  },

  // Frosted glass (for overlays)
  frosted: {
    background: 'rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(40px) saturate(200%)',
    WebkitBackdropFilter: 'blur(40px) saturate(200%)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
  },

  // Input glass
  input: {
    background: 'rgba(255, 255, 255, 0.03)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '10px',
    '&:focus': {
      background: 'rgba(255, 255, 255, 0.05)',
      border: '1px solid rgba(99, 102, 241, 0.5)',
    },
  },
};
```

#### MUI Theme Configuration

```typescript
// theme/muiTheme.ts
import { createTheme } from '@mui/material/styles';
import { glassColors, glassEffects } from './glassEffects';

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: glassColors.primary.main,
      light: glassColors.primary.light,
      dark: glassColors.primary.dark,
    },
    secondary: {
      main: glassColors.secondary.main,
    },
    background: {
      default: glassColors.background.default,
      paper: glassColors.background.paper,
    },
    text: {
      primary: glassColors.text.primary,
      secondary: glassColors.text.secondary,
    },
    divider: glassColors.divider,
  },

  typography: {
    fontFamily: '"Inter", "Segoe UI", "Roboto", sans-serif',
    h1: {
      fontSize: '2.5rem',
      fontWeight: 600,
      letterSpacing: '-0.02em',
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 600,
      letterSpacing: '-0.01em',
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.6,
    },
  },

  shape: {
    borderRadius: 12,
  },

  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          ...glassEffects.card,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 12px 48px 0 rgba(0, 0, 0, 0.5)',
          },
        },
      },
    },

    MuiPaper: {
      styleOverrides: {
        root: {
          ...glassEffects.card,
        },
        elevation1: {
          ...glassEffects.subtle,
        },
        elevation2: {
          ...glassEffects.card,
        },
        elevation3: {
          ...glassEffects.elevated,
        },
      },
    },

    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          borderRadius: '10px',
          padding: '10px 24px',
          transition: 'all 0.2s ease',
        },
        contained: {
          background: `linear-gradient(135deg, ${glassColors.primary.main}, ${glassColors.primary.dark})`,
          ...glassEffects.card,
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 8px 24px 0 rgba(99, 102, 241, 0.4)',
          },
        },
        outlined: {
          ...glassEffects.input,
          borderColor: glassColors.glass.border,
          '&:hover': {
            background: glassColors.glass.white,
            borderColor: glassColors.primary.main,
          },
        },
      },
    },

    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            ...glassEffects.input,
          },
        },
      },
    },

    MuiDialog: {
      styleOverrides: {
        paper: {
          ...glassEffects.elevated,
        },
      },
    },

    MuiAppBar: {
      styleOverrides: {
        root: {
          ...glassEffects.frosted,
          boxShadow: 'none',
          borderBottom: `1px solid ${glassColors.glass.border}`,
        },
      },
    },
  },
});
```

### Component Examples

#### Glass Card Component

```tsx
// components/GlassCard.tsx
import { Card, CardProps } from '@mui/material';
import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface GlassCardProps extends CardProps {
  children: ReactNode;
  hover?: boolean;
  intensity?: 'subtle' | 'normal' | 'elevated';
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  hover = true,
  intensity = 'normal',
  ...props
}) => {
  const MotionCard = motion(Card);

  return (
    <MotionCard
      whileHover={hover ? { y: -4, scale: 1.01 } : {}}
      transition={{ duration: 0.2 }}
      elevation={intensity === 'subtle' ? 1 : intensity === 'elevated' ? 3 : 2}
      {...props}
    >
      {children}
    </MotionCard>
  );
};
```

#### Document Editor Component

```tsx
// components/DocumentEditor.tsx
import { Box, Paper, Toolbar, IconButton, Typography } from '@mui/material';
import { motion } from 'framer-motion';
import { useState } from 'react';

export const DocumentEditor: React.FC = () => {
  const [zoom, setZoom] = useState(100);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      {/* Toolbar */}
      <Paper
        elevation={0}
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 10,
          background: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        }}
      >
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Sales Agreement
          </Typography>
          {/* Toolbar buttons */}
        </Toolbar>
      </Paper>

      {/* Document Canvas */}
      <Box
        sx={{
          flexGrow: 1,
          overflow: 'auto',
          background: 'rgba(15, 23, 42, 1)',
          p: 4,
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Paper
            elevation={3}
            sx={{
              maxWidth: '8.5in',
              minHeight: '11in',
              mx: 'auto',
              p: '1in',
              background: 'rgba(255, 255, 255, 0.95)',
              transform: `scale(${zoom / 100})`,
              transformOrigin: 'top center',
              transition: 'transform 0.2s ease',
            }}
          >
            {/* Document content */}
          </Paper>
        </motion.div>
      </Box>
    </Box>
  );
};
```

#### Dashboard Component

```tsx
// app/dashboard/page.tsx
import { Grid, Box, Typography } from '@mui/material';
import { GlassCard } from '@/components/GlassCard';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const stats = [
    { label: 'Total Documents', value: 250, change: '+12%' },
    { label: 'Pending Signatures', value: 15, change: '-3%' },
    { label: 'Completed', value: 180, change: '+8%' },
    { label: 'Revenue', value: '$125k', change: '+15%' },
  ];

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: 600 }}>
        Dashboard
      </Typography>

      <Grid container spacing={3}>
        {stats.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={stat.label}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              <GlassCard>
                <Box sx={{ p: 3 }}>
                  <Typography variant="body2" color="text.secondary">
                    {stat.label}
                  </Typography>
                  <Typography variant="h3" sx={{ my: 1, fontWeight: 600 }}>
                    {stat.value}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: stat.change.startsWith('+') ? 'success.main' : 'error.main',
                    }}
                  >
                    {stat.change} from last month
                  </Typography>
                </Box>
              </GlassCard>
            </motion.div>
          </Grid>
        ))}
      </Grid>

      {/* More dashboard content */}
    </Box>
  );
}
```

### Responsive Design

#### Breakpoints

```typescript
// theme/breakpoints.ts
export const breakpoints = {
  xs: 0,
  sm: 600,
  md: 960,
  lg: 1280,
  xl: 1920,
};
```

#### Mobile-First Approach

```tsx
// Use MUI's responsive utilities
<Box
  sx={{
    // Mobile (default)
    flexDirection: 'column',
    p: 2,

    // Tablet and up
    [theme.breakpoints.up('md')]: {
      flexDirection: 'row',
      p: 4,
    },

    // Desktop and up
    [theme.breakpoints.up('lg')]: {
      p: 6,
    },
  }}
>
  {/* Content */}
</Box>
```

### Accessibility

- **WCAG 2.1 AA compliance**
- Keyboard navigation support
- Screen reader optimization
- Focus indicators with glass styling
- Color contrast ratios > 4.5:1
- ARIA labels and roles

```tsx
// Accessible button with glass effect
<Button
  aria-label="Send document for signature"
  role="button"
  tabIndex={0}
  sx={{
    ...glassEffects.card,
    '&:focus-visible': {
      outline: '2px solid',
      outlineColor: 'primary.main',
      outlineOffset: '2px',
    },
  }}
>
  Send Document
</Button>
```

---

## 6. Security & Compliance

### Security Measures

#### 1. Data Encryption

**At Rest:**
- AES-256 encryption for all stored documents
- AWS KMS for key management
- Encrypted database fields (sensitive data)

**In Transit:**
- TLS 1.3 for all communications
- Certificate pinning for mobile apps
- HSTS headers

#### 2. Authentication & Authorization

**Multi-Factor Authentication:**
- TOTP (Time-based One-Time Password)
- SMS verification
- Email verification

**RBAC (Role-Based Access Control):**
```typescript
// Permission system
enum Permission {
  // Documents
  DOCUMENT_CREATE = 'document:create',
  DOCUMENT_VIEW = 'document:view',
  DOCUMENT_EDIT = 'document:edit',
  DOCUMENT_DELETE = 'document:delete',
  DOCUMENT_SEND = 'document:send',

  // Templates
  TEMPLATE_CREATE = 'template:create',
  TEMPLATE_MANAGE = 'template:manage',

  // Approvals
  APPROVAL_MANAGE = 'approval:manage',
  APPROVAL_APPROVE = 'approval:approve',

  // Users
  USER_INVITE = 'user:invite',
  USER_MANAGE = 'user:manage',

  // Workspace
  WORKSPACE_SETTINGS = 'workspace:settings',
  WORKSPACE_BILLING = 'workspace:billing',

  // Signing
  IN_PERSON_SIGNING = 'signing:in_person',
}

const rolePermissions = {
  owner: Object.values(Permission),
  admin: [
    Permission.DOCUMENT_CREATE,
    Permission.DOCUMENT_VIEW,
    Permission.DOCUMENT_EDIT,
    Permission.DOCUMENT_SEND,
    Permission.TEMPLATE_CREATE,
    Permission.TEMPLATE_MANAGE,
    Permission.APPROVAL_MANAGE,
    Permission.USER_INVITE,
    Permission.USER_MANAGE,
    Permission.IN_PERSON_SIGNING,
  ],
  manager: [
    Permission.DOCUMENT_CREATE,
    Permission.DOCUMENT_VIEW,
    Permission.DOCUMENT_EDIT,
    Permission.DOCUMENT_SEND,
    Permission.TEMPLATE_CREATE,
    Permission.APPROVAL_APPROVE,
  ],
  member: [
    Permission.DOCUMENT_CREATE,
    Permission.DOCUMENT_VIEW,
    Permission.DOCUMENT_SEND,
  ],
};
```

#### 3. API Security

- Rate limiting (configurable per plan)
- API key rotation
- Webhook signature verification (HMAC-SHA256)
- Input validation and sanitization
- CORS configuration
- CSRF protection

#### 4. Document Security

- Watermarking for sensitive documents
- Access codes for recipient authentication
- ID verification integration
- IP address logging
- Audit trail for all actions
- Protected PDFs (prevent copying, printing)

### Compliance

#### 1. E-Signature Compliance

**United States:**
- ESIGN Act compliance
- UETA compliance

**European Union:**
- eIDAS compliance
- QES (Qualified Electronic Signature) support

**Audit Trail Requirements:**
- Signer identity verification
- Document integrity verification
- Timestamp for each action
- IP address logging
- User agent logging
- Tamper-evident seal

#### 2. Data Protection

**GDPR Compliance:**
- Data subject rights (access, deletion, portability)
- Consent management
- Data processing agreements
- Privacy by design
- Data breach notification

**HIPAA Compliance (Optional Add-on):**
- Business Associate Agreement (BAA)
- PHI encryption
- Access controls
- Audit logs
- Breach notification

#### 3. SOC 2 Type II

**Trust Service Criteria:**
- Security
- Availability
- Processing integrity
- Confidentiality
- Privacy

**Implementation:**
- Annual audits
- Continuous monitoring
- Incident response procedures
- Vendor management
- Employee training

#### 4. Payment Security

**PCI DSS Compliance:**
- Never store card data (use Stripe, PayPal)
- Secure payment forms (iframe or redirect)
- SSL/TLS encryption
- Regular security testing

---

## 7. Infrastructure & DevOps

### Cloud Infrastructure (AWS)

#### Architecture Components

```yaml
# Infrastructure overview
VPC:
  - Public Subnets: Load balancers, NAT gateways
  - Private Subnets: Application servers, databases
  - Availability Zones: Multi-AZ deployment (3 AZs)

Compute:
  - ECS Fargate: Containerized microservices
  - Lambda: Serverless functions (webhooks, processing)
  - EC2: Specific workloads (document processing)

Database:
  - RDS PostgreSQL: Multi-AZ with read replicas
  - DocumentDB: MongoDB-compatible
  - ElastiCache Redis: Cluster mode

Storage:
  - S3: Document storage (versioned, encrypted)
  - CloudFront: CDN for global delivery
  - EFS: Shared file system

Networking:
  - ALB: Application load balancing
  - Route53: DNS management
  - CloudFront: CDN and DDoS protection

Security:
  - WAF: Web application firewall
  - KMS: Key management
  - Secrets Manager: Credentials storage
  - Shield: DDoS protection
```

#### Infrastructure as Code (Terraform)

```hcl
# terraform/main.tf
provider "aws" {
  region = "us-east-1"
}

# VPC
module "vpc" {
  source = "terraform-aws-modules/vpc/aws"

  name = "pandadoc-clone-vpc"
  cidr = "10.0.0.0/16"

  azs             = ["us-east-1a", "us-east-1b", "us-east-1c"]
  private_subnets = ["10.0.1.0/24", "10.0.2.0/24", "10.0.3.0/24"]
  public_subnets  = ["10.0.101.0/24", "10.0.102.0/24", "10.0.103.0/24"]

  enable_nat_gateway = true
  enable_vpn_gateway = false

  tags = {
    Environment = "production"
  }
}

# RDS PostgreSQL
resource "aws_db_instance" "postgres" {
  identifier        = "pandadoc-postgres"
  engine            = "postgres"
  engine_version    = "15.3"
  instance_class    = "db.r6g.xlarge"
  allocated_storage = 100
  storage_encrypted = true

  multi_az               = true
  db_subnet_group_name   = aws_db_subnet_group.default.name
  vpc_security_group_ids = [aws_security_group.db.id]

  backup_retention_period = 7
  backup_window          = "03:00-04:00"
  maintenance_window     = "mon:04:00-mon:05:00"

  tags = {
    Environment = "production"
  }
}

# ECS Cluster
resource "aws_ecs_cluster" "main" {
  name = "pandadoc-cluster"

  setting {
    name  = "containerInsights"
    value = "enabled"
  }
}

# S3 Bucket for documents
resource "aws_s3_bucket" "documents" {
  bucket = "pandadoc-documents-prod"

  versioning {
    enabled = true
  }

  server_side_encryption_configuration {
    rule {
      apply_server_side_encryption_by_default {
        sse_algorithm     = "aws:kms"
        kms_master_key_id = aws_kms_key.documents.arn
      }
    }
  }

  lifecycle_rule {
    enabled = true

    transition {
      days          = 90
      storage_class = "INTELLIGENT_TIERING"
    }
  }
}
```

### CI/CD Pipeline (GitHub Actions)

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

env:
  AWS_REGION: us-east-1
  ECR_REPOSITORY: pandadoc-clone

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run linting
        run: npm run lint

      - name: Run tests
        run: npm run test:ci

      - name: Run type checking
        run: npm run type-check

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v2
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: ${{ env.AWS_REGION }}

      - name: Login to Amazon ECR
        id: login-ecr
        uses: aws-actions/amazon-ecr-login@v1

      - name: Build and push Docker image
        env:
          ECR_REGISTRY: ${{ steps.login-ecr.outputs.registry }}
          IMAGE_TAG: ${{ github.sha }}
        run: |
          docker build -t $ECR_REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG .
          docker push $ECR_REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG

  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to ECS
        run: |
          aws ecs update-service \
            --cluster pandadoc-cluster \
            --service pandadoc-api \
            --force-new-deployment
```

### Monitoring & Observability

#### DataDog Configuration

```yaml
# datadog/datadog.yaml
api_key: ${DATADOG_API_KEY}
site: datadoghq.com

logs_enabled: true
apm_enabled: true

# APM Configuration
apm_config:
  enabled: true
  env: production

# Log Collection
logs_config:
  enabled: true
  container_collect_all: true

# Metrics
dogstatsd_enabled: true

# Integrations
integrations:
  postgres:
    host: ${DB_HOST}
    port: 5432
    username: ${DB_USER}
    password: ${DB_PASSWORD}

  redis:
    host: ${REDIS_HOST}
    port: 6379

  nginx:
    nginx_status_url: http://localhost:80/nginx_status
```

#### Application Metrics

```typescript
// monitoring/metrics.ts
import { StatsD } from 'node-statsd';

const statsd = new StatsD({
  host: process.env.STATSD_HOST,
  port: 8125,
});

export const metrics = {
  // Document metrics
  documentCreated: () => {
    statsd.increment('document.created');
  },

  documentSent: () => {
    statsd.increment('document.sent');
  },

  documentCompleted: () => {
    statsd.increment('document.completed');
  },

  // Performance metrics
  documentCreationTime: (duration: number) => {
    statsd.timing('document.creation_time', duration);
  },

  apiRequestDuration: (endpoint: string, duration: number) => {
    statsd.timing(`api.request.${endpoint}`, duration);
  },

  // Business metrics
  revenue: (amount: number) => {
    statsd.gauge('revenue.total', amount);
  },
};
```

### Disaster Recovery

#### Backup Strategy

**Database Backups:**
- Automated daily backups (retained for 30 days)
- Point-in-time recovery (PITR) for last 7 days
- Cross-region backup replication

**Document Backups:**
- S3 versioning enabled
- Cross-region replication to secondary region
- Glacier archival for compliance (7 years)

**Recovery Time Objective (RTO):** 4 hours
**Recovery Point Objective (RPO):** 1 hour

---

## 8. Development Roadmap

### Phase 1: MVP (Months 1-3)

#### Core Features

**Week 1-2: Setup & Infrastructure**
- Set up AWS infrastructure (Terraform)
- Configure CI/CD pipelines
- Set up development, staging, production environments
- Initialize Next.js + NestJS projects
- Set up databases (PostgreSQL, MongoDB, Redis)

**Week 3-4: Authentication & User Management**
- User registration and login
- JWT authentication
- Email verification
- Password reset
- Basic workspace creation
- User roles (Owner, Admin, Member)

**Week 5-6: Document Management**
- Document CRUD operations
- Simple document editor (text only)
- Document versioning
- Document listing and search
- PDF generation (basic)

**Week 7-8: Templates**
- Template creation and management
- Template-based document creation
- Basic fields (text, date, signature)
- Template library

**Week 9-10: E-Signature**
- Recipient management
- Email sending
- Signing workflow
- Signature capture
- Basic audit trail
- Signature certificate generation

**Week 11-12: Frontend & UI**
- Glassmorphism design system
- Dashboard
- Document editor UI
- Template builder UI
- Signing interface
- Responsive design

**MVP Features:**
- ✅ User authentication
- ✅ Workspace management
- ✅ Basic document creation
- ✅ Template system
- ✅ E-signature workflow
- ✅ PDF generation
- ✅ Email notifications
- ✅ Basic audit trail

### Phase 2: Core Platform (Months 4-6)

**Month 4:**
- Advanced document editor (images, tables, styling)
- Variable/merge fields
- Conditional fields
- Content library
- Document bundling
- Approval workflows (basic)

**Month 5:**
- Forms creation and publishing
- Form submissions
- Branding customization
- Email templates
- Recipient experience settings
- Auto-reminders and expirations

**Month 6:**
- Product catalog
- Pricing tables
- Basic CPQ
- Payment integration (Stripe)
- Analytics dashboard
- Activity tracking

### Phase 3: Advanced Features (Months 7-9)

**Month 7:**
- Smart Content (conditional blocks)
- Advanced approval workflows
- CRM integrations (Salesforce, HubSpot)
- Cloud storage integrations
- Zapier integration

**Month 8:**
- API v1 release
- Webhook system
- SDKs (Python, Node.js, PHP, Java)
- API documentation
- Developer portal

**Month 9:**
- Advanced CPQ (Quote Builder)
- Bundles
- Multi-currency support
- Recurring payments
- Installments
- Advanced analytics and reporting

### Phase 4: Enterprise Features (Months 10-12)

**Month 10:**
- SSO (SAML 2.0) with major providers
- Advanced RBAC
- Audit logs
- Compliance features (GDPR, HIPAA)
- Data retention policies

**Month 11:**
- Virtual Data Rooms
- Advanced collaboration (comments, mentions)
- Mobile apps (iOS, Android)
- Embedded experiences
- White-labeling

**Month 12:**
- RON (Remote Online Notarization)
- QES (Qualified Electronic Signature)
- Advanced security features
- Performance optimization
- Load testing and scaling

### Post-Launch: Continuous Improvement

**Ongoing:**
- Bug fixes and stability
- Performance optimization
- New integrations
- Feature enhancements
- Security updates
- Compliance certifications (SOC 2, ISO 27001)

---

## 9. Cost Estimation

### Infrastructure Costs (Monthly)

**AWS Services (Production):**
- ECS Fargate (10 tasks): $150
- RDS PostgreSQL (Multi-AZ): $400
- DocumentDB (MongoDB): $350
- ElastiCache Redis: $200
- S3 Storage (1TB): $25
- CloudFront (CDN): $100
- Load Balancers: $50
- Lambda: $50
- Total AWS: **~$1,325/month**

**Third-Party Services:**
- DataDog (APM + Logs): $150
- Sentry (Error tracking): $29
- SendGrid (Email): $15 - $100
- Stripe (Payment processing): Pay-per-transaction
- SSL Certificates: $50
- Domain: $12
- Total Third-Party: **~$256-$341/month**

**Total Infrastructure: ~$1,581-$1,666/month**

### Development Costs

**Team (US-based):**
- 2 Full-stack Engineers: $250k/year
- 1 DevOps Engineer: $140k/year
- 1 UI/UX Designer: $120k/year
- 1 Product Manager: $130k/year
- 1 QA Engineer: $100k/year

**Total: $740k/year** (~$62k/month)

**12-Month MVP to Launch: ~$740k + ~$20k infrastructure = ~$760k**

---

## 10. Additional Recommendations

### Security Best Practices

1. Regular penetration testing
2. Bug bounty program
3. Security training for developers
4. Code review process
5. Dependency scanning (Snyk, Dependabot)

### Performance Optimization

1. Implement caching strategies (Redis, CDN)
2. Database query optimization
3. Lazy loading for large documents
4. Image optimization (WebP, compression)
5. Code splitting and bundle optimization

### Scalability Considerations

1. Horizontal scaling with load balancers
2. Database read replicas
3. Microservices architecture
4. Event-driven architecture (message queues)
5. Auto-scaling policies

### User Experience

1. Progressive Web App (PWA) support
2. Offline mode for document viewing
3. Real-time collaboration
4. Smart suggestions (AI-powered)
5. Accessibility compliance (WCAG 2.1 AA)

---

## Conclusion

This specification provides a comprehensive blueprint for building a PandaDoc-like SaaS platform with modern glassmorphism design. The recommended technology stack (Next.js, NestJS, PostgreSQL, MongoDB) provides a solid foundation for scalability and maintainability.

**Key Success Factors:**
1. Start with MVP and iterate based on user feedback
2. Prioritize security and compliance from day one
3. Invest in developer experience (API, documentation)
4. Focus on performance and user experience
5. Build for scale from the beginning

**Next Steps:**
1. Finalize technology choices
2. Assemble development team
3. Set up infrastructure
4. Begin Phase 1 development
5. Establish feedback loops with early users

This platform has the potential to compete effectively in the document management and e-signature market with its modern design, comprehensive features, and developer-friendly API.
