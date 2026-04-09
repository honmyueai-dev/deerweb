from django.contrib import admin
from .models import Deer, Product, Customer, Sale, SaleItem, Bloodline, HarvestRecord


@admin.register(Deer)
class DeerAdmin(admin.ModelAdmin):
    list_display = ['deer_no', 'name', 'gender', 'farm_name', 'birth_date', 'created_at']
    list_filter = ['gender', 'farm_name', 'created_at']
    search_fields = ['deer_no', 'name']
    readonly_fields = ['created_at', 'updated_at']


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ['product_no', 'name', 'category', 'unit_price', 'stock_quantity']
    list_filter = ['category', 'created_at']
    search_fields = ['product_no', 'name']
    readonly_fields = ['created_at', 'updated_at']


@admin.register(Customer)
class CustomerAdmin(admin.ModelAdmin):
    list_display = ['name', 'phone', 'email', 'line_id', 'address']
    search_fields = ['name', 'phone', 'email', 'line_id']
    readonly_fields = ['created_at', 'updated_at']


@admin.register(Sale)
class SaleAdmin(admin.ModelAdmin):
    list_display = ['sale_no', 'customer', 'sale_date', 'total_amount', 'status']
    list_filter = ['status', 'sale_date']
    search_fields = ['sale_no', 'customer__name']
    readonly_fields = ['created_at', 'updated_at', 'sale_date']


@admin.register(SaleItem)
class SaleItemAdmin(admin.ModelAdmin):
    list_display = ['sale', 'product', 'quantity', 'subtotal']
    list_filter = ['sale__sale_date']
    search_fields = ['sale__sale_no', 'product__name']
    readonly_fields = ['created_at']


@admin.register(Bloodline)
class BloodlineAdmin(admin.ModelAdmin):
    list_display = ['deer1', 'deer2', 'relationship']
    search_fields = ['deer1__deer_no', 'deer2__deer_no']
    readonly_fields = ['created_at', 'updated_at']


@admin.register(HarvestRecord)
class HarvestRecordAdmin(admin.ModelAdmin):
    list_display = ['deer', 'customer', 'harvest_date', 'item_type', 'quantity', 'unit', 'total_amount']
    list_filter = ['item_type', 'harvest_date']
    search_fields = ['deer__deer_no', 'deer__name', 'customer__name', 'note']
    readonly_fields = ['total_amount', 'created_at', 'updated_at']
