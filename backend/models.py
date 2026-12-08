from sqlalchemy import (MetaData, Table, Column, Integer, String, Text, Float,
                        Boolean, DateTime, ForeignKey, inspect, text)

SCHEMA = {
    "users": {
        "username":       {"type": "str", "max": 50, "required": True, "unique": True},
        "email":          {"type": "str", "max": 100, "required": True, "unique": True},
        "password":       {"type": "str", "required": False, "secret": True},
        "age":            {"type": "int"},
        "co2eqkg":        {"type": "int", "default": 0},
        "target_co2eqkg": {"type": "int", "default": 2000},
        "area":           {"type": "str", "max": 50},
        "role":           {"type": "str", "max": 20, "default": "user"},
        "status":         {"type": "str", "max": 20, "default": "approved"},    # approved | suspended | rejected
        "avatar_url":     {"type": "str", "max": 255},
    },
    "audit_log": {
        "user_id":    {"type": "int", "fk": "users.id"},
        "action":     {"type": "str", "max": 100, "required": True},
        "detail":     {"type": "text"},
        "created_at": {"type": "datetime"},
    },
    "footprint_log": {
        "user_id":   {"type": "int", "fk": "users.id", "required": True},
        "co2eqkg":   {"type": "int", "required": True},
        "logged_at": {"type": "datetime", "required": True},
        "note":      {"type": "str", "max": 255},
    },
    "bookings": {
        "user_id":      {"type": "int", "fk": "users.id", "required": True},
        "service_name": {"type": "str", "max": 100, "required": True},
        "booking_date": {"type": "str", "max": 30, "required": True},
        "time_slot":    {"type": "str", "max": 30, "required": True},
        "notes":        {"type": "str", "max": 255},
        "status":       {"type": "str", "max": 20, "default": "confirmed"},
        "created_at":   {"type": "datetime"},
    },
    "tickets": {
        "user_id":   {"type": "int", "fk": "users.id", "required": True},
        "subject":   {"type": "str", "max": 100, "required": True},
        "message":   {"type": "text", "required": True},
        "status":      {"type": "str", "max": 20, "default": "open"},
        "created_at":  {"type": "datetime"},
    }
}

TYPES = {
    "str": String,
    "text": Text,
    "int": Integer,
    "float": Float,
    "bool": Boolean,
    "datetime": DateTime,
}
metadata = MetaData()
tables: dict[str, Table] = {}

def build_column(name: str, spec: dict) -> Column:
    kind = spec['type']
    coltype = String(spec.get("max", 255)) if kind == "str" else TYPES[kind]()
    args = [coltype]
    if "fk" in spec:
        args.append(ForeignKey(spec["fk"]))
    return Column(
        name,
        *args,
        nullable=not spec.get("required", False),
        unique=spec.get("unique", False),
        default=spec.get("default"),
    )

for table_name, cols in SCHEMA.items():
    tables[table_name] = Table(
        table_name,
        metadata,
        Column("id", Integer, primary_key=True),
        *[build_column(n, s) for n, s in cols.items()],
    )

def sync_schema(engine):
    """Create missing tables, and add missing columns to existing ones."""
    metadata.create_all(engine)
    insp = inspect(engine)
    with engine.begin() as conn:
        for name, table in tables.items():
            existing = {c["name"] for c in insp.get_columns(name)}
            for col in table.columns:
                if col.name not in existing:
                    ddl = col.type.compile(engine.dialect)
                    conn.execute(text(f'ALTER TABLE "{name}" ADD COLUMN "{col.name}" {ddl}'))
                    print(f"+ added column {name}.{col.name}")
