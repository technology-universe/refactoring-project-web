import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DocHandleComponent } from './doc-handle.component';

describe('DocHandleComponent', () => {
  let component: DocHandleComponent;
  let fixture: ComponentFixture<DocHandleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DocHandleComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DocHandleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
