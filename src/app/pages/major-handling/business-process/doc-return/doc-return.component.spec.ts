import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DocReturnComponent } from './doc-return.component';

describe('DocReturnComponent', () => {
  let component: DocReturnComponent;
  let fixture: ComponentFixture<DocReturnComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DocReturnComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DocReturnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
