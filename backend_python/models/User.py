from tinydb import TinyDB, Query
import os

# Database file path
DB_PATH = os.path.join(os.path.dirname(__file__), '..', 'data', 'users.json')

# Ensure data directory exists
os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)

# Initialize TinyDB
db = TinyDB(DB_PATH)
users_table = db.table('users')

class User:
    """User model for database operations"""
    
    @staticmethod
    def find_one(query_dict):
        """Find a single user matching the query"""
        UserQuery = Query()
        
        # Build query
        if 'email' in query_dict:
            result = users_table.search(UserQuery.email == query_dict['email'])
        elif '_id' in query_dict:
            result = users_table.search(UserQuery._id == query_dict['_id'])
        else:
            return None
        
        return result[0] if result else None
    
    @staticmethod
    def insert(user_data):
        """Insert a new user"""
        # Generate unique ID
        import time
        user_data['_id'] = str(int(time.time() * 1000))
        doc_id = users_table.insert(user_data)
        return user_data
    
    @staticmethod
    def update(query_dict, update_data):
        """Update user data"""
        UserQuery = Query()
        
        # Extract $set operations
        if '$set' in update_data:
            set_data = update_data['$set']
        else:
            set_data = update_data
        
        # Build query
        result = []
        if '_id' in query_dict:
            result = users_table.update(set_data, UserQuery._id == query_dict['_id'])
        elif 'email' in query_dict:
            result = users_table.update(set_data, UserQuery.email == query_dict['email'])
        
        return result
    
    @staticmethod
    def delete(query_dict):
        """Delete a user"""
        UserQuery = Query()
        
        if '_id' in query_dict:
            users_table.remove(UserQuery._id == query_dict['_id'])
        elif 'email' in query_dict:
            users_table.remove(UserQuery.email == query_dict['email'])
        
        return True
