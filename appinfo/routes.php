<?php

declare(strict_types=1);

return [
    'routes' => [
        // Page route - renders the editor SPA
        ['name' => 'page#editor', 'url' => '/editor', 'verb' => 'GET'],

        // File API routes
        ['name' => 'file#get', 'url' => '/api/v1/file', 'verb' => 'GET'],
        ['name' => 'file#save', 'url' => '/api/v1/file', 'verb' => 'PUT'],
    ],
];
