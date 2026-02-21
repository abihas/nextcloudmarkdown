<?php

declare(strict_types=1);

namespace OCA\MarkdownEditor\Tests\Unit\Service;

use OCA\MarkdownEditor\Service\ConflictException;
use OCA\MarkdownEditor\Service\FileService;
use OCP\Files\File;
use OCP\Files\Folder;
use OCP\Files\IRootFolder;
use OCP\Files\NotFoundException;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;

class FileServiceTest extends TestCase {
    private FileService $service;
    private IRootFolder&MockObject $rootFolder;
    private Folder&MockObject $userFolder;

    protected function setUp(): void {
        $this->rootFolder = $this->createMock(IRootFolder::class);
        $this->userFolder = $this->createMock(Folder::class);

        $this->rootFolder
            ->method('getUserFolder')
            ->with('testuser')
            ->willReturn($this->userFolder);

        $this->service = new FileService($this->rootFolder);
    }

    public function testGetFileReturnsContentAndEtag(): void {
        $file = $this->createMock(File::class);
        $file->method('getContent')->willReturn('# Hello World');
        $file->method('getEtag')->willReturn('abc123');
        $file->method('getName')->willReturn('hello.md');
        $file->method('getMTime')->willReturn(1700000000);

        $this->userFolder->method('get')->with('/hello.md')->willReturn($file);

        $result = $this->service->getFile('testuser', '/hello.md');

        $this->assertSame('# Hello World', $result['content']);
        $this->assertSame('abc123', $result['etag']);
        $this->assertSame('hello.md', $result['name']);
    }

    public function testSaveFileUpdatesContent(): void {
        $file = $this->createMock(File::class);
        $file->method('getEtag')
            ->willReturnOnConsecutiveCalls('abc123', 'def456');
        $file->expects($this->once())
            ->method('putContent')
            ->with('# Updated');

        $this->userFolder->method('get')->with('/hello.md')->willReturn($file);

        $result = $this->service->saveFile('testuser', '/hello.md', '# Updated', 'abc123');

        $this->assertSame('def456', $result['etag']);
    }

    public function testSaveFileThrowsConflictOnEtagMismatch(): void {
        $this->expectException(ConflictException::class);

        $file = $this->createMock(File::class);
        $file->method('getEtag')->willReturn('server-etag');

        $this->userFolder->method('get')->with('/hello.md')->willReturn($file);

        $this->service->saveFile('testuser', '/hello.md', '# Content', 'client-stale-etag');
    }

    public function testGetFileThrowsNotFoundForDirectory(): void {
        $this->expectException(NotFoundException::class);

        $folder = $this->createMock(Folder::class);
        $this->userFolder->method('get')->willReturn($folder);

        $this->service->getFile('testuser', '/some/dir');
    }
}
