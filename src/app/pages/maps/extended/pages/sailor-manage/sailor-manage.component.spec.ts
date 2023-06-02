import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SailorManageComponent } from './sailor-manage.component';

describe('SailorManageComponent', () => {
  let component: SailorManageComponent;
  let fixture: ComponentFixture<SailorManageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SailorManageComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SailorManageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
