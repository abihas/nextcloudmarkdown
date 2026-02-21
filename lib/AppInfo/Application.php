<?php

declare(strict_types=1);

namespace OCA\MarkdownEditor\AppInfo;

use OCP\AppFramework\App;
use OCP\AppFramework\Bootstrap\IBootContext;
use OCP\AppFramework\Bootstrap\IBootstrap;
use OCP\AppFramework\Bootstrap\IRegistrationContext;

class Application extends App implements IBootstrap {
    public const APP_ID = 'markdown_editor';

    public function __construct() {
        parent::__construct(self::APP_ID);
    }

    public function register(IRegistrationContext $context): void {
        // Services are auto-wired via DI container
        // File handler registration happens in frontend (src/main.ts)
    }

    public function boot(IBootContext $context): void {
        // No boot-time setup needed for a file handler app
    }
}
