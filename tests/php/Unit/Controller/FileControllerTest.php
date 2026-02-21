<?php

declare(strict_types=1);

namespace OCA\MarkdownEditor\Tests\Unit\Controller;

use OCA\MarkdownEditor\Controller\FileController;
use OCA\MarkdownEditor\Service\ConflictException;
use OCA\MarkdownEditor\Service\FileService;
use OCP\AppFramework\Http;
use OCP\IRequest;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;

class FileControllerTest extends TestCase {
    private FileController $controller;
    private FileService&MockObject $fileService;
    private IRequest&MockObject $request;

    protected function setUp(): void {
        $this->request = $this->createMock(IRequest::class);
        $this->fileService = $this->createMock(FileService::class);

        $this->controller = new FileController(
            $this->request,
            $this->fileService,
            'testuser',
        );
    }

    public function testGetReturnsFileData(): void {
        $this->fileService
            ->expects($this->once())
            ->method('getFile')
            ->with('testuser', '/Notes/test.md')
            ->willReturn([
                'content' => '# Hello',
                'etag'    => 'abc123',
                'name'    => 'test.md',
                'mtime'   => 1700000000,
            ]);

        $response = $this->controller->get('/Notes/test.md');

        $this->assertSame(Http::STATUS_OK, $response->getStatus());
        $data = $response->getData();
        $this->assertSame('# Hello', $data['content']);
        $this->assertSame('abc123', $data['etag']);
    }

    public function testGetReturnsNotFoundWhenFileMissing(): void {
        $this->fileService
            ->method('getFile')
            ->willThrowException(new \OCP\Files\NotFoundException());

        $response = $this->controller->get('/Notes/missing.md');

        $this->assertSame(Http::STATUS_NOT_FOUND, $response->getStatus());
    }

    public function testSaveReturnNewEtag(): void {
        $this->fileService
            ->expects($this->once())
            ->method('saveFile')
            ->with('testuser', '/Notes/test.md', '# Updated', 'abc123')
            ->willReturn(['etag' => 'def456']);

        $response = $this->controller->save('/Notes/test.md', '# Updated', 'abc123');

        $this->assertSame(Http::STATUS_OK, $response->getStatus());
        $this->assertSame('def456', $response->getData()['etag']);
    }

    public function testSaveReturns409OnConflict(): void {
        $this->fileService
            ->method('saveFile')
            ->willThrowException(new ConflictException());

        $response = $this->controller->save('/Notes/test.md', '# Updated', 'stale-etag');

        $this->assertSame(Http::STATUS_CONFLICT, $response->getStatus());
    }

    public function testGetReturnsUnauthorizedWithoutUser(): void {
        $controller = new FileController($this->request, $this->fileService, null);
        $response = $controller->get('/Notes/test.md');
        $this->assertSame(Http::STATUS_UNAUTHORIZED, $response->getStatus());
    }
}
