# Database Migrations

This project uses Alembic for database migrations.

## Commands

### Check current migration status
```bash
alembic current
```

### View migration history
```bash
alembic history
```

### Create a new migration
```bash
alembic revision --autogenerate -m "Description of changes"
```

### Apply migrations (upgrade to latest)
```bash
alembic upgrade head
```

### Rollback one migration
```bash
alembic downgrade -1
```

### Rollback to specific revision
```bash
alembic downgrade <revision_id>
```

## Notes

- Always review auto-generated migrations before applying
- The initial migration (001_initial) is a baseline - the tenants table already existed
- Database connection is configured via DATABASE_URL in .env file
- Migration files are in `alembic/versions/`
