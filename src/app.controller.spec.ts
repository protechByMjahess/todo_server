import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;
  let appService: AppService;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
    appService = app.get<AppService>(AppService);
  });

  it('should be defined', () => {
    expect(appController).toBeDefined();
  });

  describe('GET / - getHello', () => {
    it('should return "Hello World!"', () => {
      const result = 'Hello World!';
      jest.spyOn(appService, 'getHello').mockReturnValue(result);

      expect(appController.getHello()).toBe(result);
      expect(appService.getHello).toHaveBeenCalledTimes(1);
    });

    it('should call appService.getHello method', () => {
      const mockResult = 'Hello World!';
      const getHelloSpy = jest
        .spyOn(appService, 'getHello')
        .mockReturnValue(mockResult);

      const result = appController.getHello();

      expect(result).toBe(mockResult);
      expect(getHelloSpy).toHaveBeenCalled();
      expect(getHelloSpy).toHaveBeenCalledTimes(1);
    });

    it('should return string type', () => {
      const result = appController.getHello();
      expect(typeof result).toBe('string');
    });
  });
});
