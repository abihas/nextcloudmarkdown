<?php

declare(strict_types=1);

namespace OCA\MarkdownEditor\Service;

use OCP\Files\File;
use OCP\Files\IRootFolder;
use OCP\Files\NotFoundException;

class ConflictException extends \RuntimeException {}

class FileService {
    public function __construct(
        private IRootFolder $rootFolder,
    ) {}

    /**
     * Get file content and metadata.
     *
     * @return array{content: string, etag: string, name: string, mtime: int}
     * @throws NotFoundException
     */
    public function getFile(string $userId, string $path): array {
        $file = $this->getUserFile($userId, $path);

        return [
            'content' => $file->getContent(),
            'etag'    => $file->getEtag(),
            'name'    => $file->getName(),
            'mtime'   => $file->getMTime(),
        ];
    }

    /**
     * Save file content with etag conflict detection.
     *
     * @return array{etag: string}
     * @throws ConflictException if server etag differs from client etag
     * @throws NotFoundException
     */
    public function saveFile(string $userId, string $path, string $content, string $clientEtag): array {
        $file = $this->getUserFile($userId, $path);

        // Etag conflict detection — prevents data loss with two open tabs
        if ($file->getEtag() !== $clientEtag) {
            throw new ConflictException('File was modified externally');
        }

        $file->putContent($content);

        return [
            'etag' => $file->getEtag(),
        ];
    }

    /**
     * @throws NotFoundException
     */
    private function getUserFile(string $userId, string $path): File {
        $userFolder = $this->rootFolder->getUserFolder($userId);
        $node = $userFolder->get($path);

        if (!($node instanceof File)) {
            throw new NotFoundException('Path is not a file: ' . $path);
        }

        return $node;
    }
}
