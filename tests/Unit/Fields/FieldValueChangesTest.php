<?php

declare(strict_types=1);

use SeviaFlow\Ui\Fields\FieldValueChanges;

it('retains the declared path of an ordinary nested Livewire update', function (): void {
    expect(FieldValueChanges::paths('name', ['name' => null], ['name' => null]))->toBe(['name']);
});

it('finds only changed supplied paths for whole array updates', function (): void {
    expect(FieldValueChanges::paths(null, [
        'name' => null, 'untouched' => null, 'omitted' => 'keep', 'changed' => 'clear me',
        'rows' => [['country' => 'PL', 'city' => 'byd']],
        'tags' => ['a', 'b'],
    ], [
        'name' => 'Name', 'untouched' => null, 'changed' => null,
        'rows' => [['country' => 'NO', 'city' => 'byd']], 'tags' => ['a'],
    ]))->toBe(['name', 'changed', 'rows.0.country', 'tags']);
});
