from rest_framework import serializers
from django.db import transaction
from decimal import Decimal
import json
from .models import Deer, Product, Customer, Sale, SaleItem, Bloodline, HarvestRecord


class DeerSerializer(serializers.ModelSerializer):
    """鹿隻序列化器"""
    age = serializers.IntegerField(read_only=True)
    
    class Meta:
        model = Deer
        fields = ['id', 'deer_no', 'name', 'farm_name', 'gender', 'birth_date', 'birth_lunar', 'birth_solar_term',
                  'father_no', 'mother_no', 'note', 'deer_photo', 'age', 
                  'created_at', 'updated_at']
        read_only_fields = ['id', 'birth_lunar', 'birth_solar_term', 'created_at', 'updated_at']


class ProductSerializer(serializers.ModelSerializer):
    """產品序列化器"""
    
    class Meta:
        model = Product
        fields = ['id', 'product_no', 'name', 'category', 'specification', 
                  'unit_price', 'stock_quantity', 'note', 'product_photo', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


class CustomerSerializer(serializers.ModelSerializer):
    """客戶序列化器"""
    
    class Meta:
        model = Customer
        fields = ['id', 'name', 'phone', 'email', 'line_id', 'address', 'notice', 'customer_photo', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


class SaleItemSerializer(serializers.ModelSerializer):
    """銷售項目序列化器"""
    product_name = serializers.CharField(source='product.name', read_only=True)
    
    class Meta:
        model = SaleItem
        fields = ['id', 'product', 'product_name', 'quantity', 'unit_price', 'subtotal']
        read_only_fields = ['id', 'product_name']
        extra_kwargs = {
            'unit_price': {'required': False},
            'subtotal': {'required': False},
        }


class SaleSerializer(serializers.ModelSerializer):
    """銷售訂單序列化器"""
    items = SaleItemSerializer(many=True)
    customer_name = serializers.CharField(source='customer.name', read_only=True)
    
    class Meta:
        model = Sale
        fields = ['id', 'sale_no', 'customer', 'customer_name', 'sale_date', 'sale_lunar', 'sale_solar_term',
                  'total_amount', 'status', 'note', 'sale_photo', 'items', 'created_at', 'updated_at']
        read_only_fields = ['id', 'sale_no', 'sale_lunar', 'sale_solar_term', 'total_amount', 'created_at', 'updated_at']

    def to_internal_value(self, data):
        mutable_data = data.copy()
        raw_items = mutable_data.get('items')

        if isinstance(raw_items, str):
            try:
                mutable_data['items'] = json.loads(raw_items)
            except json.JSONDecodeError as exc:
                raise serializers.ValidationError({'items': f'Invalid JSON format: {exc}'})

        return super().to_internal_value(mutable_data)

    def validate_items(self, value):
        if not value:
            raise serializers.ValidationError('銷售訂單至少需要一筆商品項目。')
        return value

    @transaction.atomic
    def create(self, validated_data):
        items_data = validated_data.pop('items', [])
        last_sale = Sale.objects.order_by('-id').first()
        next_id = (last_sale.id + 1) if last_sale else 1
        validated_data['sale_no'] = f"SALE{next_id:06d}"
        sale = Sale.objects.create(**validated_data)

        total_amount = Decimal('0')
        for item_data in items_data:
            product = item_data['product']
            quantity = item_data.get('quantity', 1)
            unit_price = item_data.get('unit_price') or product.unit_price
            subtotal = Decimal(str(unit_price)) * Decimal(str(quantity))

            SaleItem.objects.create(
                sale=sale,
                product=product,
                quantity=quantity,
                unit_price=unit_price,
                subtotal=subtotal,
            )
            total_amount += subtotal

        sale.total_amount = total_amount
        sale.save(update_fields=['total_amount'])
        return sale

    @transaction.atomic
    def update(self, instance, validated_data):
        items_data = validated_data.pop('items', None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        if items_data is not None:
            instance.items.all().delete()
            total_amount = Decimal('0')

            for item_data in items_data:
                product = item_data['product']
                quantity = item_data.get('quantity', 1)
                unit_price = item_data.get('unit_price') or product.unit_price
                subtotal = Decimal(str(unit_price)) * Decimal(str(quantity))

                SaleItem.objects.create(
                    sale=instance,
                    product=product,
                    quantity=quantity,
                    unit_price=unit_price,
                    subtotal=subtotal,
                )
                total_amount += subtotal

            instance.total_amount = total_amount

        instance.save()
        return instance


class BloodlineSerializer(serializers.ModelSerializer):
    """血統記錄序列化器"""
    deer1_no = serializers.CharField(source='deer1.deer_no', read_only=True)
    deer2_no = serializers.CharField(source='deer2.deer_no', read_only=True)
    
    class Meta:
        model = Bloodline
        fields = ['id', 'deer1', 'deer1_no', 'deer2', 'deer2_no', 'relationship', 
                  'note', 'bloodline_photo', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


class HarvestRecordSerializer(serializers.ModelSerializer):
    """採收記錄序列化器"""
    deer_no = serializers.CharField(source='deer.deer_no', read_only=True)
    deer_name = serializers.CharField(source='deer.name', read_only=True)
    customer_name = serializers.CharField(source='customer.name', read_only=True)
    customer_phone = serializers.CharField(source='customer.phone', read_only=True)
    customer_address = serializers.CharField(source='customer.address', read_only=True)
    item_type_display = serializers.CharField(source='get_item_type_display', read_only=True)

    class Meta:
        model = HarvestRecord
        fields = [
            'id', 'deer', 'deer_no', 'deer_name', 'customer', 'customer_name', 'customer_phone', 'customer_address',
            'harvest_date', 'harvest_lunar', 'harvest_solar_term', 'item_type',
            'item_type_display', 'quantity', 'unit', 'unit_price', 'total_amount',
            'note', 'harvest_photo', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'harvest_lunar', 'harvest_solar_term', 'total_amount', 'created_at', 'updated_at']
