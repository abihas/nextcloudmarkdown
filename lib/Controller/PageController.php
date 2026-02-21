<?php

declare(strict_types=1);

namespace OCA\MarkdownEditor\Controller;

use OCA\MarkdownEditor\AppInfo\Application;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\TemplateResponse;
use OCP\IRequest;
use OCP\Util;

class PageController extends Controller {
    public function __construct(IRequest $request) {
        parent::__construct(Application::APP_ID, $request);
    }

    /**
     * Renders the editor SPA template.
     * The file path is passed as a query parameter: ?path=/path/to/file.md
     */
    #[NoAdminRequired]
    #[FrontpageRoute(verb: 'GET', url: '/editor')]
    public function editor(): TemplateResponse {
        Util::addScript(Application::APP_ID, 'markdown_editor-editor');
        Util::addStyle(Application::APP_ID, 'editor');
        Util::addStyle(Application::APP_ID, 'preview');
        Util::addStyle(Application::APP_ID, 'callouts');

        return new TemplateResponse(Application::APP_ID, 'editor');
    }
}
