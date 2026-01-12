import os
from flask import Flask
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from dotenv import load_dotenv

# Step A: Define db object FIRST to avoid loops
db = SQLAlchemy()

load_dotenv() 

def create_app():
    app = Flask(__name__)
    CORS(app) # Crucial: Allows the React 'Post' to reach Flask
    
    app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL')
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    
    # Step B: Initialize db with the app
    db.init_app(app)
    
    # Step C: Import routes INSIDE the function to break the loop
    from .routes import main
    app.register_blueprint(main)
    
    return app