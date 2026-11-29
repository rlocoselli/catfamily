-- The database owner can migrate its schema without cluster-wide superuser rights.
ALTER ROLE catfamily NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION;
