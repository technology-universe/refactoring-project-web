import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateDcForDocComponent } from './create-dc.component';

describe('CreateDcComponent', () => {
  let component: CreateDcForDocComponent;
  let fixture: ComponentFixture<CreateDcForDocComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreateDcForDocComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateDcForDocComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
