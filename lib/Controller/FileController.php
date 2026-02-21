<?php

declare(strict_types=1);

namespace OCA\MarkdownEditor\Controller;

use OCA\MarkdownEditor\AppInfo\Application;
use OCA\MarkdownEditor\Service\FileService;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IRequest;

class FileController extends Controller {
    public function __construct(
        IRequest $request,
        private FileService $fileService,
        private ?string $userId,
    ) {
        parent::__construct(Application::APP_ID, $request);
    }

    /**
     * GET /api/v1/file?path=/path/to/file.md
     * Returns file content and etag for conflict detection.
     */
    #[NoAdminRequired]
    public function get(string $path): JSONResponse {
        if ($this->userId === null) {
            return new JSONResponse(['error' => 'Not logged in'], Http::STATUS_UNAUTHORIZED);
        }

        try {
            $result = $this->fileService->getFile($this->userId, $path);
            return new JSONResponse($result);
        } catch (\OCP\Files\NotFoundException $e) {
            return new JSONResponse(['error' => 'File not found'], Http::STATUS_NOT_FOUND);
        } catch (\Exception $e) {
            return new JSONResponse(['error' => $e->getMessage()], Http::STATUS_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * PUT /api/v1/file
     * Body: { path, content, etag }
     * Returns updated etag on success, 409 on conflict.
     */
    #[NoAdminRequired]
    public function save(string $path, string $content, string $etag): JSONResponse {
        if ($this->userId === null) {
            return new JSONResponse(['error' => 'Not logged in'], Http::STATUS_UNAUTHORIZED);
        }

        try {
            $result = $this->fileService->saveFile($this->userId, $path, $content, $etag);
            return new JSONResponse($result);
        } catch (\OCA\MarkdownEditor\Service\ConflictException $e) {
            return new JSONResponse(['error' => 'Conflict: file was modified externally'], Http::STATUS_CONFLICT);
        } catch (\OCP\Files\NotFoundException $e) {
            return new JSONResponse(['error' => 'File not found'], Http::STATUS_NOT_FOUND);
        } catch (\Exception $e) {
            return new JSONResponse(['error' => $e->getMessage()], Http::STATUS_INTERNAL_SERVER_ERROR);
        }
    }
}
