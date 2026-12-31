# Beta.2 candidate acceptance: Core registry and native PL/EN UI

This is the A1 review gate, **not a published beta.2 release**. Review Core PR
[#7](https://github.com/seviaflow/core/pull/7) and UI PR
[#13](https://github.com/seviaflow/ui/pull/13) together before merging either
candidate or tagging a release. This test uses a disposable, synthetic host;
never point it at a real customer database or mail transport.

## Developer checks

Use the supported PHP/Laravel matrix in each package's CI manifest. In each
checkout run `composer validate --strict`, `composer install`, `composer check`.
For UI, additionally run `npm ci`, `npm test` and `npm run build` on Node 22;
the committed bundle should not change. For integration with the candidate
Core, follow the path-repository instructions below. Do not commit the temporary
Composer repository configuration or lockfile to the packages.

## Clean consumer install (candidate branches, no public tags)

In a new empty directory, with PHP 8.3+ and Composer installed:

```sh
git clone --branch feat/module-configuration https://github.com/seviaflow/core.git core
git clone --branch fix/native-pl-en-localization https://github.com/seviaflow/ui.git ui
composer create-project laravel/laravel:^13.0 smoke
cd smoke
composer config repositories.seviaflow-core '{"type":"path","url":"../core","options":{"symlink":true,"versions":{"seviaflow/core":"0.1.0-beta.2"}}}'
composer config repositories.seviaflow-ui '{"type":"path","url":"../ui","options":{"symlink":true,"versions":{"seviaflow/ui":"0.1.0-beta.2"}}}'
composer require seviaflow/core:'^0.1@beta' seviaflow/ui:'^0.1@beta'
php artisan vendor:publish --tag=seviaflow-ui-assets --force
```

The local version aliases above are for acceptance only. Composer stability
flags are root-only: on a normal stable-only host, requiring only UI with an
`@beta` flag does not permit the transitive Core beta. Both named requirements
are necessary; do not lower global `minimum-stability` to dev.

For Laravel 12, create the host with `laravel/laravel:^12.0` and explicitly
require `livewire/livewire:^3.0` to exercise the other adapter target.

## Test a resource in the panel

In the isolated host, create a customer model/migration with `name` (required)
and timestamps, and a standard resource in `app/SeviaFlow/Resources`:

```php
<?php
namespace App\SeviaFlow\Resources;

use App\Models\Customer;
use SeviaFlow\Core\Resources\Columns\TextColumn;
use SeviaFlow\Core\Resources\Fields\TextField;
use SeviaFlow\Core\Resources\Form;
use SeviaFlow\Core\Resources\Resource;
use SeviaFlow\Core\Resources\Table;

final class CustomerResource extends Resource
{
    protected static string $model = Customer::class;

    public static function navigationLabel(): ?string
    {
        return app()->getLocale() === 'pl' ? 'Klienci' : 'Customers';
    }

    public static function table(Table $table): Table
    {
        return $table->columns([TextColumn::make('name')->label('Name')->searchable()]);
    }

    public static function form(Form $form): Form
    {
        return $form->fields([TextField::make('name')->label('Name')->required()]);
    }
}
```

Give `Customer` a fillable `name`; run migrations, add two synthetic users and
configure Core's `seviaflow.permissions.admin_gate` to authorize **only** the
synthetic administrator (use your application's actual role check in a real
host). No generated admin account or globally permissive gate should be used.
Run `php artisan serve --host=127.0.0.1` with `APP_LOCALE=pl`, then `en`, and
keep `APP_FALLBACK_LOCALE=en`. Check:

1. `/admin/login`: localized login, bad-password error, admin login success;
   a non-admin with a valid password cannot open `/admin/resources/customers`.
2. `/admin/resources/customers/create`: empty create shows localized validation;
   a valid name is stored without rewriting its value, show/list reflect the
   saved record. Resource/field labels are the host's responsibility.
3. Edit the record, modify the name, cancel navigation and dismiss the localized
   unsaved-changes prompt. The input retains its unsaved text. Save; revisit list
   and verify the updated name is persisted. Repeat in both languages.
4. Exercise Core's registry tests: defaults, strict types, read/write
   authorization, scope separation, and redacted credentials not accepted as
   replacements. The registry does not persist settings or expose HTTP routes.

See [localization](localization.md) for the later SeviaConsent adapter removal
checklist. Passing this independent smoke test is **not** evidence that the
SeviaConsent adapter can already be removed or that an actual Packagist tag
has been tested. Candidate acceptance and publication are separate gates.
