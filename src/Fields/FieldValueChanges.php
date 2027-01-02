<?php

declare(strict_types=1);

namespace SeviaFlow\Ui\Fields;

/**
 * Livewire can replace an entire array after bundling rapid field changes. The
 * lifecycle hook then has no nested path. An unchanged placeholder is not an
 * explicitly submitted field; an omitted top-level key must remain omitted.
 */
final class FieldValueChanges
{
    /**
     * @param  array<string, mixed>  $before
     * @param  array<string, mixed>  $after
     * @return list<string>
     */
    public static function paths(?string $path, array $before, array $after): array
    {
        if ($path !== null && $path !== '') {
            return [$path];
        }

        return self::changed($before, $after);
    }

    /**
     * @param  array<array-key, mixed>  $before
     * @param  array<array-key, mixed>  $after
     * @return list<string>
     */
    private static function changed(array $before, array $after, string $parent = ''): array
    {
        $paths = [];
        foreach ($after as $key => $value) {
            $path = $parent === '' ? (string) $key : $parent.'.'.$key;
            if ($path === '' || (array_key_exists($key, $before) && $before[$key] === $value)) {
                continue;
            }
            if (is_array($value) && is_array($before[$key] ?? null)) {
                $paths = [...$paths, ...self::changed($before[$key], $value, $path)];
            } else {
                $paths[] = $path;
            }
        }

        // A nested removal is a change to that field. At the top level, absent
        // keys intentionally do not mark field presence or manufacture nulls.
        if ($parent !== '' && array_diff_key($before, $after) !== []) {
            $paths[] = $parent;
        }

        return array_values(array_unique($paths));
    }
}
