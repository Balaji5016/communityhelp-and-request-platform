from app import create_app
from app.models import db # Explicitly import db for table creation

app = create_app()

if __name__ == "__main__":
    with app.app_context():
        # Creates MySQL tables if they don't exist
        db.create_all()
        
    print("Server running on http://127.0.0.1:5000")
    app.run(debug=True, port=5000)