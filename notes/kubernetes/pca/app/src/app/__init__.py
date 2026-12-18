from flask import Flask, jsonify, request
from prometheus_client import Counter, start_http_server

app = Flask(__name__)


@app.get("/cars")
def list_cars():
    # Dummy response for the example
    return jsonify([{"id": 1, "make": "Toyota", "model": "Corolla"}])


# Metric name should follow Prometheus naming conventions (lowercase, underscores)
http_requests_total = Counter("http_requests_total", "Total number of HTTP requests")


@app.get("/cars")
def list_cars():
    http_requests_total.inc()  # increment by 1
    return jsonify([{"id": 1, "make": "Toyota", "model": "Corolla"}])


@app.get("/cars")
def list_cars():
    http_requests_total.inc()
    return jsonify([{"id": 1, "make": "Toyota", "model": "Corolla"}])


@app.get("/cars/<int:car_id>")
def get_car(car_id):
    http_requests_total.inc()
    return jsonify({"id": car_id, "make": "Toyota", "model": "Corolla"})


@app.post("/cars")
def create_car():
    http_requests_total.inc()
    # pretend to create a car
    return jsonify({"id": 2}), 201


@app.patch("/cars/<int:car_id>")
def update_car(car_id):
    http_requests_total.inc()
    # pretend to update a car
    return jsonify({"id": car_id})


@app.delete("/cars/<int:car_id>")
def delete_car(car_id):
    http_requests_total.inc()
    return "", 204


if __name__ == "__main__":
    # start_http_server exposes metrics at the root path of the given port (e.g., http://127.0.0.1:8000)
    start_http_server(8000)
    app.run(host="0.0.0.0", port=5001)
