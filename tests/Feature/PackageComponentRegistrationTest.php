<?php

declare(strict_types=1);

use Livewire\Livewire;
use SeviaFlow\Ui\Livewire\AdminUserIndex;
use SeviaFlow\Ui\Livewire\AdminUserRolesForm;
use SeviaFlow\Ui\Livewire\Dashboard;
use SeviaFlow\Ui\Livewire\ResourceForm;
use SeviaFlow\Ui\Livewire\ResourceIndex;
use SeviaFlow\Ui\Livewire\ResourceShow;
use SeviaFlow\Ui\Livewire\RoleForm;
use SeviaFlow\Ui\Livewire\RoleIndex;

it('resolves every package route component by its stable wire name in a fresh registry', function (): void {
    // The full-page route is initially mounted by FQCN, but subsequent HTTP
    // requests resolve the snapshot name in a fresh application/container.
    // Do not call Livewire::test(FQCN) first: that can mask the registry issue.
    foreach ([
        'sevia-flow.ui.livewire.admin-user-index' => AdminUserIndex::class,
        'sevia-flow.ui.livewire.admin-user-roles-form' => AdminUserRolesForm::class,
        'sevia-flow.ui.livewire.dashboard' => Dashboard::class,
        'sevia-flow.ui.livewire.resource-form' => ResourceForm::class,
        'sevia-flow.ui.livewire.resource-index' => ResourceIndex::class,
        'sevia-flow.ui.livewire.resource-show' => ResourceShow::class,
        'sevia-flow.ui.livewire.role-form' => RoleForm::class,
        'sevia-flow.ui.livewire.role-index' => RoleIndex::class,
    ] as $alias => $class) {
        expect(Livewire::new($alias))->toBeInstanceOf($class);
    }
});
