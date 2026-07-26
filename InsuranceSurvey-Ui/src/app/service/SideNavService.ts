import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SideNavService {
  private sideNavStateSubject = new BehaviorSubject<boolean>(false);

  sideNavState = this.sideNavStateSubject.asObservable();

  constructor() {}

  setSideNavState(state: boolean) {
    this.sideNavStateSubject.next(state);
  }
}
