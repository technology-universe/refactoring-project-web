import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CapacityMngForeignComponent } from './capacity-mng-foreign.component';

describe('CapacityMngForeignComponent', () => {
  let component: CapacityMngForeignComponent;
  let fixture: ComponentFixture<CapacityMngForeignComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CapacityMngForeignComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CapacityMngForeignComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
