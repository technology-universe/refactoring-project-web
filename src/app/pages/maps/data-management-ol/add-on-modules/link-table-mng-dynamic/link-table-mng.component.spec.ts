import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LinkTableMngComponent } from './link-table-mng.component';

describe('LinkTableMngComponent', () => {
  let component: LinkTableMngComponent;
  let fixture: ComponentFixture<LinkTableMngComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LinkTableMngComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LinkTableMngComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
