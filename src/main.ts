window.onload = () => {
  import('./environments/environment').then((env) => {
    if (env.environment?.production) {
      import('@angular/core').then((core) => core.enableProdMode());
    }
  });

  import('rxjs').then((operators) => {
    const load$ = operators
      .combineLatest([
        import('./app/app.module'),
        import('@angular/platform-browser-dynamic'),
      ])
      .subscribe(([module, platform]) => {
        platform
          .platformBrowserDynamic()
          .bootstrapModule(module.AppModule)
          .catch((err) => {})
          .finally(() => {
            load$.unsubscribe();
          });
      });
  });
};
