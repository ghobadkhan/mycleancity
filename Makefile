NPM ?= npm
PYTHON ?= python3
LIVERELOAD ?= .venv/bin/livereload
PORT ?= 8000
TARGET ?=
REMOTE_DIR ?= www
DEPLOY_ARGS ?=

.PHONY: build dev deploy

build:
	$(NPM) run build

dev: build
	$(LIVERELOAD) -p "$(PORT)" dist

clean: 
	rm -rf dist/*

deploy: build
	@if [ -z "$(TARGET)" ] || [ -z "$(REMOTE_DIR)" ]; then \
		printf '%s\n' 'Usage: make deploy TARGET=user@example.com REMOTE_DIR=public_html [DEPLOY_ARGS="-p 2222"]' >&2; \
		exit 2; \
	fi
	$(PYTHON) scripts/deploy.py $(DEPLOY_ARGS) "$(TARGET)" "$(REMOTE_DIR)"
