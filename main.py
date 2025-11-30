import eel
import sys
import os
import base64
import db

def resource_path(relative_path):
    try: base_path = sys._MEIPASS
    except Exception: base_path = os.path.abspath(".")
    return os.path.join(base_path, relative_path)

eel.init(resource_path("web"))

@eel.expose
def login(u, p): return db.login_user(u, p)
@eel.expose
def register(u, p, f, h): return db.register_user(u, p, f, h)
@eel.expose
def get_recipes_advanced(s, c, kw): return db.get_recipes_sorted(s, c, kw)
@eel.expose
def get_recipes_feed(u): return db.get_recipes_feed(u)
@eel.expose
def get_recipe(id): return db.get_recipe_detail(id)
@eel.expose
def follow_user(f, t): return db.follow_user(f, t)
@eel.expose
def unfollow_user(f, t): return db.unfollow_user(f, t)
@eel.expose
def check_follow(f, t): return db.check_is_following(f, t)
@eel.expose
def search_users(kw): return db.search_users(kw)
@eel.expose
def get_my_followers(u): return db.get_followers_list(u)
@eel.expose
def get_my_following(u): return db.get_following_list(u)
@eel.expose
def get_notifs(u): return db.get_notifs(u)
@eel.expose
def get_unread(u): return db.get_unread_count(u)
@eel.expose
def create_collection(u, n): return db.create_collection(u, n)
@eel.expose
def get_my_collections(u): return db.get_user_collections(u)
@eel.expose
def add_to_collection(cid, rid): return db.add_to_collection(cid, rid)
@eel.expose
def get_collection_items(cid): return db.get_collection_items(cid)
@eel.expose
def delete_collection(cid): return db.delete_collection(cid)
@eel.expose
def delete_recipe(id):
    img = db.delete_recipe(id)
    if img:
        try: os.remove(os.path.join(resource_path("web"), "images", img))
        except: pass
    return "success"
@eel.expose
def add_new_recipe(title, cat, ing, desc, time, serv, diff, fname, img, auth):
    try:
        target_folder = os.path.join(os.getcwd(), "web", "images")
        if not os.path.exists(target_folder): os.makedirs(target_folder)
        path = os.path.join(target_folder, fname)
        if "," in img: img = img.split(",")[1]
        with open(path, "wb") as f: f.write(base64.b64decode(img))
        return db.add_recipe(title, cat, ing, desc, fname, time, serv, diff, 0, auth)
    except Exception as e: print(e); return "failed"
@eel.expose
def update_existing_recipe(id, title, cat, ing, desc, time, serv, diff, fname, img):
    try:
        if fname and img:
            target_folder = os.path.join(os.getcwd(), "web", "images")
            if not os.path.exists(target_folder): os.makedirs(target_folder)
            path = os.path.join(target_folder, fname)
            if "," in img: img = img.split(",")[1]
            with open(path, "wb") as f: f.write(base64.b64decode(img))
            db.update_recipe(id, title, cat, ing, desc, time, serv, diff, 0, fname)
        else:
            db.update_recipe(id, title, cat, ing, desc, time, serv, diff, 0, None)
        return "success"
    except Exception as e: print(e); return "failed"
@eel.expose
def get_user_data(u): return db.get_user_info(u)
@eel.expose
def get_user_created_recipes(u): return db.get_recipes_by_author(u)
@eel.expose
def toggle_favorite(user, id): return db.toggle_favorite_status(user, id)
@eel.expose
def get_my_favorites(user): return db.get_user_favorites(user)
@eel.expose
def get_my_favorite_ids(user): return db.get_user_favorite_ids(user)
@eel.expose
def settings_change_password(u, o, n): return db.change_user_password(u, o, n)
@eel.expose
def settings_delete_account(u, p): return db.delete_user_account(u, p)
@eel.expose
def settings_update_bio(u, f, p): return db.update_user_bio(u, f, p)
@eel.expose
def settings_get_profile(u): return db.get_user_info(u)
@eel.expose
def upload_profile_pic(user, fname, img):
    try:
        target_folder = os.path.join(os.getcwd(), "web", "images")
        if not os.path.exists(target_folder): os.makedirs(target_folder)
        path = os.path.join(target_folder, fname)
        if "," in img: img = img.split(",")[1]
        with open(path, "wb") as f: f.write(base64.b64decode(img))
        return db.update_profile_pic(user, fname)
    except: return "failed"
@eel.expose
def add_new_review(id, u, r, c, p=None): return db.add_review(id, u, r, c, p)
@eel.expose
def get_recipe_reviews(id): return db.get_recipe_reviews(id)
@eel.expose
def get_rating_avg(id): return db.get_average_rating(id)
@eel.expose
def add_new_recook(id, u, f, im, c):
    try:
        target_folder = os.path.join(os.getcwd(), "web", "images")
        if not os.path.exists(target_folder): os.makedirs(target_folder)
        path = os.path.join(target_folder, f)
        if "," in im: im = im.split(",")[1]
        with open(path, "wb") as x: x.write(base64.b64decode(im))
        return db.add_recook(id, u, f, c)
    except: return "failed"
@eel.expose
def get_recooks(id): return db.get_recipe_recooks(id)
@eel.expose
def get_related_recipes(c, i): return db.get_related_recipes(c, i)
@eel.expose
def shopping_add(u, i): return db.add_shopping_item(u, i)
@eel.expose
def shopping_get(u): return db.get_shopping_list(u)
@eel.expose
def shopping_toggle(id, s): return db.toggle_shopping_item(id, s)
@eel.expose
def shopping_delete(id): return db.delete_shopping_item(id)
@eel.expose
def shopping_clear(u): return db.clear_shopping_list(u)
@eel.expose
def plan_add(u, r, d, t): return db.add_meal_plan(u, r, d, t)
@eel.expose
def plan_get(u): return db.get_meal_plans(u)
@eel.expose
def plan_delete(id): return db.delete_meal_plan(id)
@eel.expose
def admin_get_all_users(): return db.admin_get_users()
@eel.expose
def admin_delete_user(u): return db.admin_delete_user(u)
@eel.expose
def admin_get_all_recipes(): return db.admin_get_recipes()
@eel.expose
def admin_get_all_reviews(): return db.admin_get_reviews()
@eel.expose
def admin_delete_review(id): return db.admin_delete_review(id)
@eel.expose
def admin_get_all_recooks(): return db.admin_get_recooks()
@eel.expose
def admin_delete_recook(id): return db.admin_delete_recook(id)

eel.start("login.html", size=(1200, 800))