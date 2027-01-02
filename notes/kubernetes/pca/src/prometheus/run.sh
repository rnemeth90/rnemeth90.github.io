#!/usr/bin/env sh
set -eu

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
IMAGE_NAME=pca-prometheus

docker build -t "$IMAGE_NAME" "$SCRIPT_DIR"
docker run --rm --name "$IMAGE_NAME" -p 9090:9090 "$IMAGE_NAME"


