import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUsersAndWorkspaces1701000001 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create workspaces table
    await queryRunner.query(`
      CREATE TABLE workspaces (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(100) UNIQUE NOT NULL,

        logo_url TEXT,
        primary_color VARCHAR(7),
        secondary_color VARCHAR(7),
        custom_domain VARCHAR(255),

        default_locale VARCHAR(10) DEFAULT 'en-US',
        timezone VARCHAR(50) DEFAULT 'UTC',

        sso_enabled BOOLEAN DEFAULT false,
        saml_metadata_url TEXT,
        saml_entity_id TEXT,

        plan_type VARCHAR(50) NOT NULL DEFAULT 'free',
        subscription_status VARCHAR(20),
        trial_ends_at TIMESTAMP,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create users table
    await queryRunner.query(`
      CREATE TABLE users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255),
        first_name VARCHAR(100),
        last_name VARCHAR(100),
        avatar_url TEXT,

        email_verified BOOLEAN DEFAULT false,
        mfa_enabled BOOLEAN DEFAULT false,
        mfa_secret VARCHAR(255),

        status VARCHAR(20) DEFAULT 'active',
        last_login_at TIMESTAMP,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create workspace_members table
    await queryRunner.query(`
      CREATE TABLE workspace_members (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        role VARCHAR(20) NOT NULL,

        permissions JSONB,

        invited_by UUID REFERENCES users(id),
        joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

        UNIQUE(workspace_id, user_id)
      );
    `);

    // Create indexes
    await queryRunner.query(`
      CREATE INDEX idx_workspace_members_workspace ON workspace_members(workspace_id);
      CREATE INDEX idx_workspace_members_user ON workspace_members(user_id);
      CREATE INDEX idx_users_email ON users(email);
      CREATE INDEX idx_workspaces_slug ON workspaces(slug);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS workspace_members CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS users CASCADE;`);
    await queryRunner.query(`DROP TABLE IF EXISTS workspaces CASCADE;`);
  }
}
