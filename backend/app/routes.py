from flask import Blueprint, request, jsonify
from . import db
from .models import HelpRequest

main = Blueprint('main', __name__)

# Add this to verify the server is running on Port 5000
@main.route('/')
def status():
    return jsonify({"status": "Backend is Online!"})

@main.route('/api/requests', methods=['GET'])
def get_requests():
    requests = HelpRequest.query.all()
    return jsonify([r.to_dict() for r in requests])

@main.route('/api/requests', methods=['POST'])
def create_request():
    try:
        data = request.get_json()
        new_request = HelpRequest(
            title=data['title'],
            description=data.get('description', 'New Request'),
            category=data.get('category', 'General')
        )
        db.session.add(new_request)
        db.session.commit()
        return jsonify(new_request.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 400