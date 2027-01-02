from flask import Flask, jsonify
from prometheus_client import Counter, start_http_server

app = Flask(__name__)

http_requests_total = Counter(
    "http_requests_total",
    "Total number of HTTP requests",
)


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


def main():
    start_http_server(8000)
    app.run(host="0.0.0.0", port=5001)


if __name__ == "__main__":
    main()
