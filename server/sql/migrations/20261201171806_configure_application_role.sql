-- migrate:up

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_roles
        WHERE rolname = 'kindisk_app'
    ) THEN
        CREATE ROLE kindisk_app WITH LOGIN;
    END IF;
END
$$;

GRANT USAGE ON SCHEMA public TO kindisk_app;

GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE
    public.users,
    public.folders,
    public.files,
    public.folderaccess,
    public.settings
TO kindisk_app;

-- migrate:down

REVOKE SELECT, INSERT, UPDATE, DELETE
ON TABLE
    public.users,
    public.folders,
    public.files,
    public.folderaccess,
    public.settings
FROM kindisk_app;

REVOKE USAGE ON SCHEMA public FROM kindisk_app;
