import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AchatsApiService, GmaoApiService } from './index';

describe('Generated OpenAPI Angular Services', () => {
  let httpMock: HttpTestingController;
  let achatsApi: AchatsApiService;
  let gmaoApi: GmaoApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    httpMock = TestBed.inject(HttpTestingController);
    achatsApi = TestBed.inject(AchatsApiService);
    gmaoApi = TestBed.inject(GmaoApiService);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('AchatsApiService.getHealth() calls GET /api/achats/health', () => {
    let status = '';
    achatsApi.getHealth().subscribe((res) => {
      status = res.status;
    });

    const req = httpMock.expectOne('/api/achats/health');
    expect(req.request.method).toBe('GET');
    req.flush({ status: 'UP', service: 'achats' });
    expect(status).toBe('UP');
  });

  it('GmaoApiService.getStatus() calls GET /api/gmao/', () => {
    let service = '';
    gmaoApi.getStatus().subscribe((res) => {
      service = res.service;
    });

    const req = httpMock.expectOne('/api/gmao/');
    expect(req.request.method).toBe('GET');
    req.flush({ service: 'gmao', status: 'ready' });
    expect(service).toBe('gmao');
  });
});
