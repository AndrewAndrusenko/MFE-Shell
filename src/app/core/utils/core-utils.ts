import { Location } from '@angular/common';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { RoutesPaths } from '@core/models/routes.consts';

export function goBackOrMainPage() {
  const location = inject(Location);
  const router = inject(Router);
  return () => {
    if (window.history.state && window.history.state.navigationId > 1) {
      location.back();
    } else {
      router.navigate([RoutesPaths.MainPage]);
    }
  }
}
