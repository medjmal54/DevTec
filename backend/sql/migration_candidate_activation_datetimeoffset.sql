SET XACT_ABORT ON;

BEGIN TRY
    BEGIN TRANSACTION;

    IF COL_LENGTH('dbo.candidat_comptes', 'activation_token_expires_at') IS NOT NULL
       AND EXISTS (
           SELECT 1
           FROM sys.columns
           WHERE object_id = OBJECT_ID('dbo.candidat_comptes')
             AND name = 'activation_token_expires_at'
             AND TYPE_NAME(user_type_id) = 'datetime2'
       )
    BEGIN
        ALTER TABLE dbo.candidat_comptes
            ADD activation_token_expires_at_utc DATETIMEOFFSET(7) NULL;

        UPDATE dbo.candidat_comptes
        SET activation_token_expires_at_utc =
            TODATETIMEOFFSET(activation_token_expires_at, '+00:00');

        ALTER TABLE dbo.candidat_comptes
            DROP COLUMN activation_token_expires_at;

        EXEC sp_rename
            'dbo.candidat_comptes.activation_token_expires_at_utc',
            'activation_token_expires_at',
            'COLUMN';
    END;

    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0
        ROLLBACK TRANSACTION;
    THROW;
END CATCH;
