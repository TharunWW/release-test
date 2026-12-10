"""Data access for members, plans and check-ins. All functions take a sqlite3 connection."""


def _row(row):
    return dict(row) if row is not None else None


# ---- members ----
def create_member(conn, name, email, phone=None):
    cur = conn.execute(
        "INSERT INTO members (name, email, phone) VALUES (?, ?, ?)", (name, email, phone)
    )
    conn.commit()
    return cur.lastrowid


def get_member(conn, member_id):
    return _row(
        conn.execute(
            """SELECT m.*, p.name AS plan_name FROM members m
               LEFT JOIN plans p ON p.id = m.plan_id WHERE m.id = ?""",
            (member_id,),
        ).fetchone()
    )


def find_member_by_email(conn, email):
    return _row(conn.execute("SELECT * FROM members WHERE email = ?", (email,)).fetchone())


def list_members(conn, search=None):
    sql = """SELECT m.*, p.name AS plan_name FROM members m
             LEFT JOIN plans p ON p.id = m.plan_id"""
    params = ()
    if search:
        sql += " WHERE m.name LIKE ? OR m.email LIKE ?"
        like = f"%{search}%"
        params = (like, like)
    sql += " ORDER BY m.name COLLATE NOCASE"
    return [dict(r) for r in conn.execute(sql, params).fetchall()]


def set_member_status(conn, member_id, status):
    conn.execute("UPDATE members SET status = ? WHERE id = ?", (status, member_id))
    conn.commit()


def assign_plan(conn, member_id, plan_id, start_date, end_date):
    conn.execute(
        "UPDATE members SET plan_id = ?, plan_start_date = ?, plan_end_date = ? WHERE id = ?",
        (plan_id, start_date, end_date, member_id),
    )
    conn.commit()


# ---- plans ----
def create_plan(conn, name, duration_days, price):
    cur = conn.execute(
        "INSERT INTO plans (name, duration_days, price) VALUES (?, ?, ?)",
        (name, duration_days, price),
    )
    conn.commit()
    return cur.lastrowid


def get_plan(conn, plan_id):
    return _row(conn.execute("SELECT * FROM plans WHERE id = ?", (plan_id,)).fetchone())


def list_plans(conn, active_only=False):
    sql = "SELECT * FROM plans"
    if active_only:
        sql += " WHERE is_active = 1"
    sql += " ORDER BY name COLLATE NOCASE"
    return [dict(r) for r in conn.execute(sql).fetchall()]


def set_plan_active(conn, plan_id, is_active):
    conn.execute("UPDATE plans SET is_active = ? WHERE id = ?", (1 if is_active else 0, plan_id))
    conn.commit()


# ---- check-ins ----
def add_checkin(conn, member_id, checked_in_at):
    cur = conn.execute(
        "INSERT INTO checkins (member_id, checked_in_at) VALUES (?, ?)",
        (member_id, checked_in_at),
    )
    conn.commit()
    return cur.lastrowid


def list_checkins(conn, member_id=None, limit=100):
    sql = """SELECT c.id, c.member_id, c.checked_in_at, m.name AS member_name
             FROM checkins c JOIN members m ON m.id = c.member_id"""
    params = []
    if member_id is not None:
        sql += " WHERE c.member_id = ?"
        params.append(member_id)
    sql += " ORDER BY c.checked_in_at DESC, c.id DESC LIMIT ?"
    params.append(limit)
    return [dict(r) for r in conn.execute(sql, params).fetchall()]
