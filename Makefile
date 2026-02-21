.PHONY: all install-deps dev build test test-php test-js clean release

APP_ID = markdown_editor
RELEASE_DIR = /tmp/$(APP_ID)

all: build

## Install all dependencies
install-deps:
	npm install
	composer install

## Start Vite dev server with hot reload
dev:
	npm run dev

## Build production assets
build:
	npm run build

## Run all tests
test: test-php test-js

## Run PHP unit tests
test-php:
	./vendor/bin/phpunit --configuration phpunit.xml

## Run JavaScript unit tests
test-js:
	npm run test

## Clean build artifacts
clean:
	rm -rf js/ dist/ tests/coverage/

## Build release tarball (used by GitHub Actions)
release: build
	rm -rf $(RELEASE_DIR)
	mkdir -p $(RELEASE_DIR)
	rsync -av \
		--exclude='.git' \
		--exclude='node_modules' \
		--exclude='vendor' \
		--exclude='src' \
		--exclude='tests' \
		--exclude='.github' \
		--exclude='*.tar.gz' \
		--exclude='Makefile' \
		--exclude='vite.config.ts' \
		--exclude='tsconfig.json' \
		--exclude='package.json' \
		--exclude='package-lock.json' \
		--exclude='composer.json' \
		--exclude='phpunit.xml' \
		. $(RELEASE_DIR)/
	cd /tmp && tar -czf $(APP_ID).tar.gz $(APP_ID)/
	mv /tmp/$(APP_ID).tar.gz .
	@echo "Release tarball: $(APP_ID).tar.gz"
