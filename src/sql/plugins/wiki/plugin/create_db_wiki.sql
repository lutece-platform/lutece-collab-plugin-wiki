-- liquibase formatted sql
-- changeset wiki:create_db_wiki.sql
-- preconditions onFail:MARK_RAN onError:WARN

-- The tables use the character set of the database: on MariaDB and MySQL it must be utf8mb4 to store the emoticons
CREATE TABLE wiki_item (
    id_item INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(100) NOT NULL,
    icon VARCHAR(100) DEFAULT NULL,
    is_published BOOLEAN DEFAULT FALSE,
    view_role VARCHAR(100) DEFAULT 'none',
    edit_role VARCHAR(100) DEFAULT 'none',
    item_type VARCHAR(20) NOT NULL,
    id_parent INT,
    item_order INT DEFAULT 0,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_modification TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_code UNIQUE (code),
    CONSTRAINT ck_wiki_item_type CHECK (item_type IN ('space', 'category', 'book', 'chapter', 'page')),
    CONSTRAINT fk_item_parent FOREIGN KEY (id_parent) REFERENCES wiki_item(id_item) ON DELETE CASCADE
);
CREATE INDEX idx_item_type ON wiki_item (item_type);
CREATE INDEX idx_parent_type ON wiki_item (id_parent, item_type);
CREATE INDEX idx_parent_order ON wiki_item (id_parent, item_order);

-- Revision table
CREATE TABLE wiki_revision (
    id_revision INT AUTO_INCREMENT PRIMARY KEY,
    entity_id INT NOT NULL,
    revision_number INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    content LONG VARCHAR,
    comment VARCHAR(500),
    author VARCHAR(100),
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_current BOOLEAN DEFAULT FALSE,
    CONSTRAINT uk_entity_revision UNIQUE (entity_id, revision_number),
    CONSTRAINT fk_revision_entity FOREIGN KEY (entity_id) REFERENCES wiki_item(id_item) ON DELETE CASCADE
);
CREATE INDEX idx_entity_current ON wiki_revision (entity_id, is_current);
CREATE INDEX idx_date_creation ON wiki_revision (date_creation DESC);

-- User permissions table
CREATE TABLE wiki_item_user_permission (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_item INT NOT NULL,
    user_guid VARCHAR(255) NOT NULL,
    user_display_name VARCHAR(255) NOT NULL,
    permission_type VARCHAR(10) NOT NULL,
    date_created TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_item_user_permission UNIQUE (id_item, user_guid, permission_type),
    CONSTRAINT fk_permission_item FOREIGN KEY (id_item) REFERENCES wiki_item(id_item) ON DELETE CASCADE
);
CREATE INDEX idx_item_permission ON wiki_item_user_permission (id_item, permission_type);
CREATE INDEX idx_user_permission ON wiki_item_user_permission (user_guid, permission_type);

-- Suggested revisions (proposed by users without edit rights, awaiting approval)
CREATE TABLE wiki_suggested_revision (
    id_suggestion INT AUTO_INCREMENT PRIMARY KEY,
    entity_id INT NOT NULL,
    id_parent_revision INT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    content LONG VARCHAR,
    comment VARCHAR(500),
    author VARCHAR(100),
    author_guid VARCHAR(255),
    status VARCHAR(10) NOT NULL DEFAULT 'PENDING',
    review_comment VARCHAR(500),
    reviewer VARCHAR(100),
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_review TIMESTAMP NULL,
    CONSTRAINT fk_suggestion_entity FOREIGN KEY (entity_id) REFERENCES wiki_item(id_item) ON DELETE CASCADE
);
CREATE INDEX idx_suggestion_entity_status ON wiki_suggested_revision (entity_id, status);
CREATE INDEX idx_suggestion_status ON wiki_suggested_revision (status);
CREATE INDEX idx_suggestion_author ON wiki_suggested_revision (author_guid);



-- Permissions granted to everyone sharing a directory attribute value, rather than to named users
-- changeset wiki:create_db_wiki-rev1.sql
-- preconditions onFail:MARK_RAN onError:WARN
-- precondition-sql-check expectedResult:0 SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = database() AND table_name = 'wiki_item_attribute_permission'
CREATE TABLE IF NOT EXISTS wiki_item_attribute_permission (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_item INT NOT NULL,
    attribute_name VARCHAR(255) NOT NULL,
    attribute_value VARCHAR(255) NOT NULL,
    attribute_label VARCHAR(255) NOT NULL,
    permission_type VARCHAR(10) NOT NULL,
    date_created TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_item_attribute_permission UNIQUE (id_item, attribute_name, attribute_value, permission_type),
    CONSTRAINT fk_attribute_permission_item FOREIGN KEY (id_item) REFERENCES wiki_item(id_item) ON DELETE CASCADE
);
CREATE INDEX idx_item_attribute_permission ON wiki_item_attribute_permission (id_item, permission_type);
CREATE INDEX idx_attribute_permission ON wiki_item_attribute_permission (attribute_name, attribute_value, permission_type);
