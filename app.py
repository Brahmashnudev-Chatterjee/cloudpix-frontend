from flask import Flask, render_template

# Initialize the Flask application
app = Flask(__name__)

# Route for the main feed (consumer view)
@app.route('/')
def index():
    """Serves the main media feed page."""
    return render_template('index.html')

# Route for the creator dashboard/upload page
@app.route('/creator')
def creator():
    """Serves the creator's upload page."""
    return render_template('creator.html')

# Route for the login page
@app.route('/login')
def login():
    """Serves the login page."""
    return render_template('login.html')
@app.route('/signup')
def signup():
    """Serves the signup page."""
    return render_template('signup.html')
@app.route('/profile')
def profile():
    """Serves the user's profile page."""
    return render_template('profile.html')
    
if __name__ == '__main__':
    # Runs the Flask app
    # host='0.0.0.0' makes it accessible on your local network
    # debug=True allows for auto-reloading on code changes
    app.run(host='0.0.0.0', port=5000, debug=True)