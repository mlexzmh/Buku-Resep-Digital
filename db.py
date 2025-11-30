import pymysql
import pymysql.cursors
import json
import hashlib
from datetime import datetime, date
from decimal import Decimal

def connect():
    return pymysql.connect(
        host="localhost",
        user="root",
        password="",
        database="bukuresep",
        autocommit=True,
        cursorclass=pymysql.cursors.DictCursor
    )

def hash_password(password):
    return hashlib.sha256(password.encode()).hexdigest()

def serialize(data):
    if isinstance(data, list):
        for row in data:
            serialize(row)
    elif isinstance(data, dict):
        for k, v in data.items():
            if isinstance(v, (datetime, date)):
                data[k] = v.strftime("%Y-%m-%d %H:%M")
            elif isinstance(v, Decimal):
                data[k] = float(v)
    return data

def create_notification(username, message, type="info"):
    try:
        db = connect()
        with db.cursor() as c:
            c.execute("INSERT INTO notifications(username, message, type) VALUES (%s, %s, %s)", (username, message, type))
        db.close()
    except: pass

def register_user(username, password, fullname="", phone=""):
    try:
        db = connect()
        hashed_pw = hash_password(password)
        with db.cursor() as c:
            c.execute("INSERT INTO users(username, password, favorites, profile_pic, fullname, phone, xp, role) VALUES (%s, %s, %s, %s, %s, %s, %s, 'user')", 
                       (username, hashed_pw, json.dumps([]), 'default_user.png', fullname, phone, 0))
        create_notification(username, "Selamat datang! Mulai jelajahi resep.", "success")
        db.close()
        return "success"
    except pymysql.err.IntegrityError: return "username_taken"
    except: return "failed"

def login_user(username, password):
    try:
        db = connect()
        with db.cursor() as c:
            c.execute("SELECT password, role FROM users WHERE username = %s", (username,))
            res = c.fetchone()
        db.close()
        if res and res['password'] == hash_password(password):
            return {"status": "success", "role": res['role']}
        return {"status": "failed"}
    except: return {"status": "error"}

def get_user_info(username):
    try:
        db = connect()
        with db.cursor() as c:
            c.execute("SELECT username, profile_pic, fullname, phone, xp FROM users WHERE username = %s", (username,))
            data = c.fetchone()
            if data:
                c.execute("SELECT COUNT(*) as count FROM follows WHERE following_id = %s", (username,))
                data['followers'] = c.fetchone()['count']
                c.execute("SELECT COUNT(*) as count FROM follows WHERE follower_id = %s", (username,))
                data['following'] = c.fetchone()['count']
        db.close()
        return serialize(data)
    except: return None

def update_profile_pic(u, p):
    db=connect()
    with db.cursor() as c: c.execute("UPDATE users SET profile_pic=%s WHERE username=%s",(p,u))
    db.close()
    return "success"

def update_user_bio(u, f, p):
    db=connect()
    with db.cursor() as c: c.execute("UPDATE users SET fullname=%s, phone=%s WHERE username=%s",(f,p,u))
    db.close()
    return "success"

def change_user_password(u, o, n):
    db=connect()
    with db.cursor() as c:
        c.execute("SELECT password FROM users WHERE username=%s",(u,))
        r=c.fetchone()
        if not r or r['password'] != hash_password(o): 
            db.close()
            return "wrong_password"
        c.execute("UPDATE users SET password=%s WHERE username=%s",(hash_password(n),u))
    db.close()
    return "success"

def delete_user_account(u, p):
    db=connect()
    with db.cursor() as c:
        c.execute("SELECT password FROM users WHERE username=%s",(u,))
        r=c.fetchone()
        if not r or r['password'] != hash_password(p): 
            db.close()
            return "wrong_password"
        c.execute("DELETE FROM users WHERE username=%s",(u,))
    db.close()
    return "success"

def follow_user(f, t):
    if f == t: return "failed"
    try:
        db=connect()
        with db.cursor() as c: c.execute("INSERT INTO follows(follower_id, following_id) VALUES (%s, %s)", (f, t))
        create_notification(t, f"{f} mulai mengikuti Anda!", "info")
        db.close()
        return "success"
    except: return "failed"

def unfollow_user(f, t):
    db=connect()
    with db.cursor() as c: c.execute("DELETE FROM follows WHERE follower_id=%s AND following_id=%s", (f, t))
    db.close()
    return "success"

def check_is_following(f, t):
    db=connect()
    with db.cursor() as c:
        c.execute("SELECT 1 FROM follows WHERE follower_id=%s AND following_id=%s", (f, t))
        r=c.fetchone()
    db.close()
    return True if r else False

def search_users(kw):
    db=connect()
    k=f"%{kw}%"
    with db.cursor() as c:
        c.execute("SELECT username, fullname, profile_pic FROM users WHERE username LIKE %s OR fullname LIKE %s LIMIT 10", (k, k))
        d=c.fetchall()
    db.close()
    return serialize(d)

def get_followers_list(u):
    db=connect()
    with db.cursor() as c:
        c.execute("SELECT u.username, u.fullname, u.profile_pic FROM users u JOIN follows f ON u.username = f.follower_id WHERE f.following_id = %s", (u,))
        d=c.fetchall()
    db.close()
    return serialize(d)

def get_following_list(u):
    db=connect()
    with db.cursor() as c:
        c.execute("SELECT u.username, u.fullname, u.profile_pic FROM users u JOIN follows f ON u.username = f.following_id WHERE f.follower_id = %s", (u,))
        d=c.fetchall()
    db.close()
    return serialize(d)

def add_recipe(t, c, i, d, im, ti, s, df, cost, au):
    try:
        db=connect()
        with db.cursor() as cr:
            cr.execute("INSERT INTO recipes(title, category, ingredients, description, image, cooking_time, servings, difficulty, author) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s)", (t,c,i,d,im,ti,s,df,au))
            cr.execute("UPDATE users SET xp = xp + 50 WHERE username = %s", (au,))
        db.close()
        return "success"
    except: return "failed"

def get_recipes_feed(u):
    try:
        db=connect()
        with db.cursor() as c:
            q="SELECT r.*, (SELECT COALESCE(AVG(rating),0) FROM reviews WHERE recipe_id=r.id) as avg_rating FROM recipes r WHERE r.author IN (SELECT following_id FROM follows WHERE follower_id=%s) OR r.author=%s ORDER BY r.id DESC"
            c.execute(q,(u,u))
            d=c.fetchall()
        db.close()
        return serialize(d)
    except: return []

def get_recipes_sorted(sort, cat, kw):
    try:
        db=connect()
        with db.cursor() as c:
            q="SELECT r.*, (SELECT COALESCE(AVG(rating),0) FROM reviews WHERE recipe_id=r.id) as avg_rating FROM recipes r"
            p=[]
            cond=[]
            if cat!="all": 
                cond.append("r.category=%s")
                p.append(cat)
            if kw: 
                cond.append("(r.title LIKE %s OR r.ingredients LIKE %s)")
                k=f"%{kw}%"
                p.extend([k,k])
            if cond: q+=" WHERE "+" AND ".join(cond)
            q+=" ORDER BY "+("avg_rating DESC" if sort=="rating" else "r.cooking_time ASC" if sort=="fastest" else "r.id DESC")
            c.execute(q, tuple(p))
            d=c.fetchall()
        db.close()
        return serialize(d)
    except: return []

def get_recipe_detail(rid):
    try:
        db=connect()
        with db.cursor() as c:
            c.execute("SELECT r.*, u.xp as author_xp FROM recipes r LEFT JOIN users u ON r.author=u.username WHERE r.id=%s", (rid,))
            d=c.fetchone()
        db.close()
        return serialize(d)
    except: return None

def update_recipe(id, t, c, i, d, ti, s, df, cost, im):
    db=connect()
    with db.cursor() as cr:
        if im: cr.execute("UPDATE recipes SET title=%s,category=%s,ingredients=%s,description=%s,cooking_time=%s,servings=%s,difficulty=%s,image=%s WHERE id=%s",(t,c,i,d,ti,s,df,im,id))
        else: cr.execute("UPDATE recipes SET title=%s,category=%s,ingredients=%s,description=%s,cooking_time=%s,servings=%s,difficulty=%s WHERE id=%s",(t,c,i,d,ti,s,df,id))
    db.close()
    return "success"

def delete_recipe(id):
    db=connect()
    with db.cursor() as c:
        c.execute("SELECT image FROM recipes WHERE id=%s",(id,))
        r=c.fetchone()
        im=r['image'] if r else None
        c.execute("DELETE FROM recipes WHERE id=%s",(id,))
    db.close()
    return im

def get_related_recipes(cat, id):
    try:
        db=connect()
        with db.cursor() as c:
            c.execute("SELECT * FROM recipes WHERE category=%s AND id!=%s LIMIT 3", (cat, id))
            d=c.fetchall()
            if not d:
                c.execute("SELECT * FROM recipes WHERE id!=%s ORDER BY RAND() LIMIT 3", (id,))
                d=c.fetchall()
        db.close()
        return serialize(d)
    except: return []

def get_recipes_by_author(au):
    try:
        db=connect()
        with db.cursor() as c:
            c.execute("SELECT r.*, (SELECT COALESCE(AVG(rating),0) FROM reviews WHERE recipe_id=r.id) as avg_rating FROM recipes r WHERE r.author=%s", (au,))
            d=c.fetchall()
        db.close()
        return serialize(d)
    except: return []

def create_collection(u, n): 
    db=connect()
    with db.cursor() as c: c.execute("INSERT INTO collections(username, name) VALUES (%s, %s)", (u, n))
    db.close()
    return "success"
def get_user_collections(u): 
    db=connect()
    with db.cursor() as c:
        c.execute("SELECT * FROM collections WHERE username=%s ORDER BY id DESC", (u,))
        d=c.fetchall()
    db.close()
    return serialize(d)
def add_to_collection(cid, rid): 
    try: 
        db=connect()
        with db.cursor() as c: c.execute("INSERT INTO collection_items(collection_id, recipe_id) VALUES (%s, %s)", (cid, rid))
        db.close()
        return "success"
    except: return "exists"
def get_collection_items(cid): 
    db=connect()
    with db.cursor() as c: c.execute("SELECT r.* FROM recipes r JOIN collection_items ci ON r.id = ci.recipe_id WHERE ci.collection_id = %s", (cid,))
    d=c.fetchall()
    db.close()
    return serialize(d)
def delete_collection(id): 
    db=connect()
    with db.cursor() as c: c.execute("DELETE FROM collections WHERE id=%s", (id,))
    db.close()
    return "success"

def toggle_favorite_status(u, rid):
    db=connect()
    with db.cursor() as c:
        c.execute("SELECT favorites FROM users WHERE username=%s",(u,))
        r=c.fetchone()
        try: f=json.loads(r['favorites']) if r and r['favorites'] else []
        except: f=[]
        s="added"
        if rid in f: f.remove(rid); s="removed"
        else: f.append(rid)
        c.execute("UPDATE users SET favorites=%s WHERE username=%s",(json.dumps(f),u))
    db.close()
    return s
def get_user_favorite_ids(u):
    db=connect()
    with db.cursor() as c: c.execute("SELECT favorites FROM users WHERE username=%s",(u,))
    r=c.fetchone()
    db.close()
    try: return json.loads(r['favorites']) if r and r['favorites'] else []
    except: return []
def get_user_favorites(u):
    ids = get_user_favorite_ids(u)
    if not ids: return []
    db=connect()
    with db.cursor() as c:
        s=','.join(['%s']*len(ids))
        c.execute(f"SELECT r.*, (SELECT COALESCE(AVG(rating),0) FROM reviews WHERE recipe_id=r.id) as avg_rating FROM recipes r WHERE r.id IN ({s})", tuple(ids))
        d=c.fetchall()
    db.close()
    return serialize(d)

def add_review(rid, u, r, txt, pid=None):
    try:
        db=connect()
        with db.cursor() as c:
            c.execute("INSERT INTO reviews(recipe_id,username,rating,comment,parent_id) VALUES(%s,%s,%s,%s,%s)",(rid,u,r,txt,pid))
            if pid:
                 c.execute("SELECT username FROM reviews WHERE id=%s",(pid,))
                 t=c.fetchone()['username']
                 if t!=u: create_notification(t, f"{u} membalas komentar Anda.", "info")
            else:
                 c.execute("SELECT author FROM recipes WHERE id=%s",(rid,))
                 t=c.fetchone()['author']
                 if t!=u: create_notification(t, f"{u} mengulas resep Anda.", "success")
            c.execute("UPDATE users SET xp=xp+10 WHERE username=%s",(u,))
        db.close()
        return "success"
    except: return "failed"
def get_recipe_reviews(rid):
    db=connect()
    with db.cursor() as c:
        c.execute("SELECT * FROM reviews WHERE recipe_id=%s AND parent_id IS NULL ORDER BY created_at DESC",(rid,))
        parents=c.fetchall()
        for p in parents:
            c.execute("SELECT * FROM reviews WHERE parent_id=%s ORDER BY created_at ASC",(p['id'],))
            p['replies']=serialize(c.fetchall())
    db.close()
    return serialize(parents)
def get_average_rating(rid): 
    db=connect()
    with db.cursor() as c: c.execute("SELECT AVG(rating) as avg FROM reviews WHERE recipe_id=%s",(rid,))
    r=c.fetchone()
    db.close()
    return float(r['avg']) if r and r['avg'] else 0

def add_recook(rid, u, img, txt):
    db=connect()
    with db.cursor() as c:
        c.execute("INSERT INTO recooks(recipe_id,username,image,comment) VALUES(%s,%s,%s,%s)",(rid,u,img,txt))
        c.execute("UPDATE users SET xp=xp+30 WHERE username=%s",(u,))
    db.close()
    return "success"
def get_recipe_recooks(rid): 
    db=connect()
    with db.cursor() as c: c.execute("SELECT * FROM recooks WHERE recipe_id=%s ORDER BY created_at DESC",(rid,))
    d=c.fetchall()
    db.close()
    return serialize(d)

def add_shopping_item(u, i): 
    db=connect()
    with db.cursor() as c: c.execute("INSERT INTO shopping_list(username,item) VALUES(%s,%s)",(u,i))
    db.close()
    return "success"
def get_shopping_list(u): 
    db=connect()
    with db.cursor() as c: c.execute("SELECT * FROM shopping_list WHERE username=%s ORDER BY id DESC",(u,))
    d=c.fetchall()
    db.close()
    return d
def toggle_shopping_item(id, s): 
    db=connect()
    with db.cursor() as c: c.execute("UPDATE shopping_list SET is_checked=%s WHERE id=%s",(s,id))
    db.close()
    return "success"
def delete_shopping_item(id): 
    db=connect()
    with db.cursor() as c: c.execute("DELETE FROM shopping_list WHERE id=%s",(id,))
    db.close()
    return "success"
def clear_shopping_list(u): 
    db=connect()
    with db.cursor() as c: c.execute("DELETE FROM shopping_list WHERE username=%s",(u,))
    db.close()
    return "success"
def add_meal_plan(u, rid, d, t): 
    db=connect()
    with db.cursor() as c: c.execute("INSERT INTO meal_plans(username,recipe_id,day_name,meal_time) VALUES(%s,%s,%s,%s)",(u,rid,d,t))
    db.close()
    return "success"
def get_meal_plans(u): 
    db=connect()
    with db.cursor() as c: c.execute("SELECT mp.id as plan_id, mp.day_name, mp.meal_time, r.title, r.image, r.id as recipe_id FROM meal_plans mp JOIN recipes r ON mp.recipe_id=r.id WHERE mp.username=%s ORDER BY FIELD(mp.day_name,'Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'), FIELD(mp.meal_time,'Pagi','Siang','Malam')",(u,))
    d=c.fetchall()
    db.close()
    return serialize(d)
def delete_meal_plan(id): 
    db=connect()
    with db.cursor() as c: c.execute("DELETE FROM meal_plans WHERE id=%s",(id,))
    db.close()
    return "success"
def get_notifs(u): 
    db=connect()
    with db.cursor() as c: 
        c.execute("SELECT * FROM notifications WHERE username=%s ORDER BY created_at DESC LIMIT 20",(u,))
        d=c.fetchall()
        c.execute("UPDATE notifications SET is_read=1 WHERE username=%s",(u,))
    db.close()
    return serialize(d)
def get_unread_count(u): 
    db=connect()
    with db.cursor() as c: c.execute("SELECT COUNT(*) as cnt FROM notifications WHERE username=%s AND is_read=0",(u,))
    r=c.fetchone()
    db.close()
    return r['cnt'] if r else 0

def admin_get_users():
    try:
        db=connect(); c=db.cursor(); c.execute("SELECT id, username, fullname, role, profile_pic FROM users ORDER BY id ASC"); d=c.fetchall(); db.close(); return serialize(d)
    except: return []
def admin_delete_user(username):
    try:
        db=connect(); c=db.cursor(); c.execute("DELETE FROM users WHERE username=%s", (username,)); db.close(); return "success"
    except: return "failed"
def admin_get_recipes():
    try:
        db=connect(); c=db.cursor(); c.execute("SELECT id, title, category, author, image, (SELECT COALESCE(AVG(rating),0) FROM reviews WHERE recipe_id=recipes.id) as rating FROM recipes ORDER BY id DESC"); d=c.fetchall(); db.close(); return serialize(d)
    except: return []
def admin_get_reviews():
    try:
        db=connect(); c=db.cursor()
        c.execute("SELECT rv.id, rv.username, rv.rating, rv.comment, r.title as recipe_title FROM reviews rv JOIN recipes r ON rv.recipe_id = r.id ORDER BY rv.id DESC")
        d=c.fetchall(); db.close(); return serialize(d)
    except: return []
def admin_delete_review(id):
    try: 
        db=connect(); c=db.cursor(); c.execute("DELETE FROM reviews WHERE id=%s", (id,)); db.close(); return "success"
    except: return "failed"
def admin_get_recooks():
    try:
        db=connect(); c=db.cursor()
        c.execute("SELECT rc.id, rc.username, rc.image, rc.comment, r.title as recipe_title FROM recooks rc JOIN recipes r ON rc.recipe_id = r.id ORDER BY rc.id DESC")
        d=c.fetchall(); db.close(); return serialize(d)
    except: return []
def admin_delete_recook(id):
    try: 
        db=connect(); c=db.cursor(); c.execute("DELETE FROM recooks WHERE id=%s", (id,)); db.close(); return "success"
    except: return "failed"

def convert_decimals(d): return serialize(d)
def convert_single_decimal(d): return serialize(d)