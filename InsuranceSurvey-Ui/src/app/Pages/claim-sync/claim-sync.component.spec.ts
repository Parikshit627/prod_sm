import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClaimSyncComponent } from './claim-sync.component';

describe('ClaimSyncComponent', () => {
  let component: ClaimSyncComponent;
  let fixture: ComponentFixture<ClaimSyncComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ClaimSyncComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClaimSyncComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
