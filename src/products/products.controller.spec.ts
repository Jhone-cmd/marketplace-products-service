import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { ForbiddenException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto.js';
import { Product } from './entities/product.entity.js';
import { ProductsController } from './products.controller.js';
import { ProductsService } from './products.service.js';


describe('ProductsController', () => {
  let controller: ProductsController;
  let productsService: Record<
    'create' | 'findAll' | 'findBySeller' | 'findOne',
    ReturnType<typeof vi.fn>
  >;

  const mockProduct: Product = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    name: 'Test Product',
    description: 'Test description',
    price: 99.99,
    stock: 10,
    sellerId: '123e4567-e89b-12d3-a456-426614174001',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockRequest = (role: string) =>
    ({
      user: {
        id: '123e4567-e89b-12d3-a456-426614174001',
        email: 'test@test.com',
        role,
      },
    }) as any;

  beforeEach(async () => {
    const mockProductsService = {
      create: vi.fn(),
      findAll: vi.fn(),
      findBySeller: vi.fn(),
      findOne: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductsController],
      providers: [
        {
          provide: ProductsService,
          useValue: mockProductsService,
        },
      ],
    }).compile();

    controller = module.get<ProductsController>(ProductsController);
    productsService = module.get(ProductsService);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create product when user is seller', async () => {
      const createProductDto: CreateProductDto = {
        name: 'Test Product',
        description: 'Test description',
        price: 99.99,
        stock: 10,
      };
      const req = mockRequest('seller');
      productsService.create.mockResolvedValue(mockProduct);

      const result = await controller.create(createProductDto, req);

      expect(productsService.create).toHaveBeenCalledWith(
        createProductDto,
        req.user.id,
      );
      expect(result).toEqual(mockProduct);
    });

    it('should throw ForbiddenException when user is buyer', async () => {
      const createProductDto: CreateProductDto = {
        name: 'Test Product',
        description: 'Test description',
        price: 99.99,
        stock: 10,
      };
      const req = mockRequest('buyer');

      await expect(controller.create(createProductDto, req)).rejects.toThrow(
        ForbiddenException,
      );
      expect(productsService.create).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return all products', async () => {
      const products = [mockProduct];
      productsService.findAll.mockResolvedValue(products);

      const result = await controller.findAll();

      expect(productsService.findAll).toHaveBeenCalled();
      expect(result).toEqual(products);
    });
  });

  describe('findBySeller', () => {
    it('should return products for seller', async () => {
      const sellerId = '123e4567-e89b-12d3-a456-426614174001';
      const products = [mockProduct];
      productsService.findBySeller.mockResolvedValue(products);

      const result = await controller.findBySeller(sellerId);

      expect(productsService.findBySeller).toHaveBeenCalledWith(sellerId);
      expect(result).toEqual(products);
    });
  });

  describe('findOne', () => {
    it('should return product by id', async () => {
      productsService.findOne.mockResolvedValue(mockProduct);

      const result = await controller.findOne(mockProduct.id);

      expect(productsService.findOne).toHaveBeenCalledWith(mockProduct.id);
      expect(result).toEqual(mockProduct);
    });
  });
});