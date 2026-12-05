/* SQL Server - Gestion des stages (DevTec)
   Execute in SSMS/Azure Data Studio. Adjust DB name if needed. */

IF DB_ID(N'gestion_stages') IS NULL
BEGIN
    CREATE DATABASE gestion_stages;
END
GO

USE gestion_stages;
GO

SET ANSI_NULLS ON;
SET ANSI_PADDING ON;
SET ANSI_WARNINGS ON;
SET ARITHABORT ON;
SET CONCAT_NULL_YIELDS_NULL ON;
SET QUOTED_IDENTIFIER ON;
SET NUMERIC_ROUNDABORT OFF;
GO

/* Drop in dependency order (for re-run) */
IF OBJECT_ID('dbo.candidature_competence', 'U') IS NOT NULL DROP TABLE dbo.candidature_competence;
IF OBJECT_ID('dbo.projet_niveau_etudes', 'U') IS NOT NULL DROP TABLE dbo.projet_niveau_etudes;
IF OBJECT_ID('dbo.competences_projet', 'U') IS NOT NULL DROP TABLE dbo.competences_projet;
IF OBJECT_ID('dbo.taches', 'U') IS NOT NULL DROP TABLE dbo.taches;
IF OBJECT_ID('dbo.conventions_stage', 'U') IS NOT NULL DROP TABLE dbo.conventions_stage;
IF OBJECT_ID('dbo.candidatures', 'U') IS NOT NULL DROP TABLE dbo.candidatures;
IF OBJECT_ID('dbo.candidat_comptes', 'U') IS NOT NULL DROP TABLE dbo.candidat_comptes;
IF OBJECT_ID('dbo.projets_stage', 'U') IS NOT NULL DROP TABLE dbo.projets_stage;
IF OBJECT_ID('dbo.comptes', 'U') IS NOT NULL DROP TABLE dbo.comptes;
IF OBJECT_ID('dbo.mentors', 'U') IS NOT NULL DROP TABLE dbo.mentors;
IF OBJECT_ID('dbo.agents_rh', 'U') IS NOT NULL DROP TABLE dbo.agents_rh;
IF OBJECT_ID('dbo.niveaux_etudes', 'U') IS NOT NULL DROP TABLE dbo.niveaux_etudes;
IF OBJECT_ID('dbo.competences', 'U') IS NOT NULL DROP TABLE dbo.competences;
GO

CREATE TABLE dbo.agents_rh (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    nom NVARCHAR(255) NOT NULL
);

CREATE TABLE dbo.mentors (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    nom NVARCHAR(255) NOT NULL,
    specialite NVARCHAR(255) NULL
);

CREATE TABLE dbo.comptes (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    login NVARCHAR(255) NOT NULL UNIQUE,
    mdp NVARCHAR(255) NOT NULL,
    mentor_id BIGINT NULL,
    agent_rh_id BIGINT NULL,
    CONSTRAINT FK_comptes_mentor FOREIGN KEY (mentor_id) REFERENCES dbo.mentors(id),
    CONSTRAINT FK_comptes_agent_rh FOREIGN KEY (agent_rh_id) REFERENCES dbo.agents_rh(id),
    CONSTRAINT CK_comptes_role CHECK (
        (mentor_id IS NOT NULL AND agent_rh_id IS NULL) OR
        (mentor_id IS NULL AND agent_rh_id IS NOT NULL)
    )
);

CREATE TABLE dbo.candidat_comptes (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    email NVARCHAR(255) NOT NULL UNIQUE,
    nom NVARCHAR(255) NOT NULL,
    mot_de_passe NVARCHAR(255) NULL,
    activation_token_hash NVARCHAR(64) NULL,
    activation_token_expires_at DATETIMEOFFSET(7) NULL
);

CREATE UNIQUE INDEX UX_comptes_mentor_id_not_null
    ON dbo.comptes (mentor_id)
    WHERE mentor_id IS NOT NULL;
CREATE UNIQUE INDEX UX_comptes_agent_rh_id_not_null
    ON dbo.comptes (agent_rh_id)
    WHERE agent_rh_id IS NOT NULL;

CREATE TABLE dbo.niveaux_etudes (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    niveau NVARCHAR(255) NOT NULL
);

CREATE TABLE dbo.competences (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    libelle NVARCHAR(255) NOT NULL
);

CREATE TABLE dbo.projets_stage (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    titre NVARCHAR(255) NOT NULL,
    date_debut DATE NULL,
    date_fin DATE NULL,
    objectifs NVARCHAR(190) NULL,
    statut NVARCHAR(50) NOT NULL CONSTRAINT DF_projets_stage_statut DEFAULT 'EnAttente',
    mentor_id BIGINT NOT NULL,
    CONSTRAINT FK_projets_stage_mentor FOREIGN KEY (mentor_id) REFERENCES dbo.mentors(id),
    CONSTRAINT CK_projets_stage_statut CHECK (statut IN ('EnAttente', 'Valide', 'Refusee'))
);

CREATE TABLE dbo.projet_niveau_etudes (
    projet_stage_id BIGINT NOT NULL,
    niveau_etudes_id BIGINT NOT NULL,
    CONSTRAINT PK_projet_niveau_etudes PRIMARY KEY (projet_stage_id, niveau_etudes_id),
    CONSTRAINT FK_pne_projet FOREIGN KEY (projet_stage_id) REFERENCES dbo.projets_stage(id) ON DELETE CASCADE,
    CONSTRAINT FK_pne_niveau FOREIGN KEY (niveau_etudes_id) REFERENCES dbo.niveaux_etudes(id)
);

CREATE TABLE dbo.competences_projet (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    poids FLOAT NULL,
    projet_stage_id BIGINT NOT NULL,
    competence_id BIGINT NOT NULL,
    CONSTRAINT FK_cp_projet FOREIGN KEY (projet_stage_id) REFERENCES dbo.projets_stage(id) ON DELETE CASCADE,
    CONSTRAINT FK_cp_competence FOREIGN KEY (competence_id) REFERENCES dbo.competences(id)
);

CREATE TABLE dbo.taches (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    libelle NVARCHAR(255) NOT NULL,
    projet_stage_id BIGINT NOT NULL,
    statut NVARCHAR(255) NOT NULL CONSTRAINT DF_taches_statut DEFAULT 'A_FAIRE',
    parent_tache_id BIGINT NULL,
    candidature_id BIGINT NULL,
    CONSTRAINT FK_taches_projet FOREIGN KEY (projet_stage_id) REFERENCES dbo.projets_stage(id) ON DELETE CASCADE,
    CONSTRAINT FK_taches_parent FOREIGN KEY (parent_tache_id) REFERENCES dbo.taches(id)
);

CREATE TABLE dbo.candidatures (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    nom_candidat NVARCHAR(255) NOT NULL,
    email NVARCHAR(255) NOT NULL,
    date_candidature DATE NULL,
    statut NVARCHAR(50) NOT NULL DEFAULT 'EnAttente',
    projet_stage_id BIGINT NOT NULL,
    niveau_etudes_id BIGINT NOT NULL,
    candidat_compte_id BIGINT NULL,
    CONSTRAINT FK_candidatures_projet FOREIGN KEY (projet_stage_id) REFERENCES dbo.projets_stage(id),
    CONSTRAINT FK_candidatures_niveau FOREIGN KEY (niveau_etudes_id) REFERENCES dbo.niveaux_etudes(id),
    CONSTRAINT FK_candidatures_candidat_compte FOREIGN KEY (candidat_compte_id) REFERENCES dbo.candidat_comptes(id),
    CONSTRAINT CK_candidatures_statut CHECK (statut IN ('EnAttente', 'Acceptee', 'Refusee'))
);

ALTER TABLE dbo.taches
    ADD CONSTRAINT FK_taches_candidature
    FOREIGN KEY (candidature_id) REFERENCES dbo.candidatures(id);

CREATE TABLE dbo.candidature_competence (
    candidature_id BIGINT NOT NULL,
    competence_id BIGINT NOT NULL,
    CONSTRAINT PK_candidature_competence PRIMARY KEY (candidature_id, competence_id),
    CONSTRAINT FK_cc_candidature FOREIGN KEY (candidature_id) REFERENCES dbo.candidatures(id) ON DELETE CASCADE,
    CONSTRAINT FK_cc_competence FOREIGN KEY (competence_id) REFERENCES dbo.competences(id)
);

CREATE TABLE dbo.conventions_stage (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    numero NVARCHAR(255) NOT NULL UNIQUE,
    date_creation DATE NULL,
    candidature_id BIGINT NOT NULL UNIQUE,
    CONSTRAINT FK_conventions_candidature FOREIGN KEY (candidature_id) REFERENCES dbo.candidatures(id) ON DELETE CASCADE
);
GO

/* Seed data */
SET IDENTITY_INSERT dbo.agents_rh ON;
INSERT INTO dbo.agents_rh (id, nom) VALUES (1, N'Agent RH DevTec');
SET IDENTITY_INSERT dbo.agents_rh OFF;

SET IDENTITY_INSERT dbo.mentors ON;
INSERT INTO dbo.mentors (id, nom, specialite) VALUES
(1, N'Ahmed', N'Développement mobile'),
(2, N'Sarah', N'Systèmes RH'),
(3, N'Karim', N'Data & DevOps'),
(4, N'Lina',  N'Web & Design');
SET IDENTITY_INSERT dbo.mentors OFF;

/* BCrypt hash for password: MotDePasse123 */
DECLARE @pwd NVARCHAR(255) = N'$2b$10$REGe13KJqz1P7lyUKO1Xy.QCZILhhVzwgPoWGccNTxNeOAr15XnKC';

SET IDENTITY_INSERT dbo.comptes ON;
INSERT INTO dbo.comptes (id, login, mdp, mentor_id, agent_rh_id) VALUES
(1, N'agent.rh@devtec.com', @pwd, NULL, 1),
(2, N'mentor@devtec.com',   @pwd, 1,    NULL);
SET IDENTITY_INSERT dbo.comptes OFF;

SET IDENTITY_INSERT dbo.niveaux_etudes ON;
INSERT INTO dbo.niveaux_etudes (id, niveau) VALUES
(1, N'Licence 3'),
(2, N'Mastère'),
(3, N'Ingénieur');
SET IDENTITY_INSERT dbo.niveaux_etudes OFF;

SET IDENTITY_INSERT dbo.competences ON;
INSERT INTO dbo.competences (id, libelle) VALUES
(1, N'Android / iOS'),
(2, N'UI/UX'),
(3, N'REST API'),
(4, N'Python'),
(5, N'Oracle'),
(6, N'React'),
(7, N'Docker');
SET IDENTITY_INSERT dbo.competences OFF;

SET IDENTITY_INSERT dbo.projets_stage ON;
INSERT INTO dbo.projets_stage (id, titre, date_debut, date_fin, objectifs, statut, mentor_id) VALUES
(1, N'Développement d''une application mobile', '2026-06-01', '2026-09-30', N'Créer une application mobile conviviale pour les équipes de DevTec.', N'Valide', 1),
(2, N'Refonte du portail de gestion RH',        '2026-01-01', '2026-04-30', N'Moderniser le portail interne pour centraliser les informations RH.', N'Valide', 2),
(3, N'Pipeline d''analyse des données de stage','2026-06-01', '2026-10-31', N'Construire un pipeline reproductible pour analyser les candidatures.', N'Valide', 3),
(4, N'Refonte du site vitrine client',          '2026-01-01', '2026-03-31', N'Repenser le site public de DevTec pour présenter les projets.', N'Valide', 4);
SET IDENTITY_INSERT dbo.projets_stage OFF;

INSERT INTO dbo.projet_niveau_etudes (projet_stage_id, niveau_etudes_id) VALUES
(1,1),(1,3),(2,2),(2,3),(3,3),(4,1),(4,2);

SET IDENTITY_INSERT dbo.competences_projet ON;
INSERT INTO dbo.competences_projet (id, poids, projet_stage_id, competence_id) VALUES
(1, 0.4, 1, 1), (2, 0.3, 1, 2), (3, 0.3, 1, 3),
(4, 0.5, 2, 4), (5, 0.5, 2, 5),
(6, 0.6, 3, 4), (7, 0.4, 3, 7),
(8, 0.6, 4, 6), (9, 0.4, 4, 3);
SET IDENTITY_INSERT dbo.competences_projet OFF;

SET IDENTITY_INSERT dbo.candidatures ON;
INSERT INTO dbo.candidatures (id, nom_candidat, email, date_candidature, statut, projet_stage_id, niveau_etudes_id) VALUES
(1, N'Amina Ben Ali',  N'amina.benali@example.com',  '2026-05-10', 'Acceptee',  1, 1),
(2, N'Youssef Trabelsi', N'youssef.t@example.com',   '2026-05-12', 'Acceptee',  1, 3),
(3, N'Sarra Mejri',    N'sarra.mejri@example.com',   '2026-02-03', 'Refusee',   2, 2),
(4, N'Mohamed Aziz',   N'jmalmohamed560@gmail.com',        '2026-05-15', 'Acceptee',  3, 3);
SET IDENTITY_INSERT dbo.candidatures OFF;

INSERT INTO dbo.candidature_competence (candidature_id, competence_id) VALUES
(1,1),(1,2),(2,1),(2,3),(3,6),(4,4),(4,7);
GO

