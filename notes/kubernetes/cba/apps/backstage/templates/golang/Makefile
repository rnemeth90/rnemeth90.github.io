.PHONY: check fmt fmt-check lint test vet

check: fmt-check vet test lint

fmt:
	find . -type f -name '*.go' -not -path './vendor/*' -exec gofmt -w {} +

fmt-check:
	@files="$$(find . -type f -name '*.go' -not -path './vendor/*' -exec gofmt -l {} +)"; test -z "$$files" || { printf '%s\n' "$$files"; exit 1; }

lint:
	golangci-lint run

test:
	go test -race -cover ./...

vet:
	go vet ./...
