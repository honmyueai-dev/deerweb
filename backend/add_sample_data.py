#!/usr/bin/env python
import os
import django
from datetime import date, timedelta
import random

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'deerfarm_project.settings')
django.setup()

from deerfarm_api.models import Deer, Product, Customer, Sale, SaleItem

# 清空現有數據
Deer.objects.all().delete()
Product.objects.all().delete()
Customer.objects.all().delete()
Sale.objects.all().delete()

# 添加示例鹿隻
print("添加鹿隻...")
deers = []
for i in range(5):
    deer = Deer.objects.create(
        deer_no=f"DEER{i+1:03d}",
        name=f"梅花鹿{i+1}",
        farm_name="新興牧場",
        gender='M' if i % 2 == 0 else 'F',
        birth_date=date.today() - timedelta(days=random.randint(365, 3650)),
    )
    deers.append(deer)
    print(f"  ✓ {deer.deer_no} - {deer.name}")

# 添加示例產品
print("\n添加產品...")
products_data = [
    ('PROD001', '高級鹿茸', '鹿茸', '500g', 1500, 50),
    ('PROD002', '新鮮鹿血', '鹿血', '1L', 800, 80),
    ('PROD003', '有機鹿肉', '鹿肉', '1kg', 600, 100),
    ('PROD004', '鹿茸精', '鹿副產品', '60ml', 2000, 30),
]
products = []
for no, name, cat, spec, price, stock in products_data:
    product = Product.objects.create(
        product_no=no,
        name=name,
        category=cat,
        specification=spec,
        unit_price=price,
        stock_quantity=stock,
    )
    products.append(product)
    print(f"  ✓ {product.product_no} - {product.name} (NT${price})")

# 添加示例客戶
print("\n添加客戶...")
customers = []
for i in range(4):
    customer = Customer.objects.create(
        name=f"客戶{i+1}",
        phone=f"0912345{i:03d}",
        address=f"台北市{i+1}街",
    )
    customers.append(customer)
    print(f"  ✓ {customer.name}")

# 添加示例銷售訂單
print("\n添加銷售訂單...")
for i in range(3):
    total = 0
    sale = Sale.objects.create(
        sale_no=f"SALE{i+1:06d}",
        customer=random.choice(customers),
        status=random.choice(['pending', 'processing', 'completed']),
    )
    
    # 為銷售訂單添加項目
    for j in range(random.randint(1, 3)):
        product = random.choice(products)
        qty = random.randint(1, 5)
        subtotal = qty * product.unit_price
        SaleItem.objects.create(
            sale=sale,
            product=product,
            quantity=qty,
            unit_price=product.unit_price,
            subtotal=subtotal,
        )
        total += subtotal
    
    # 更新銷售訂單總額
    sale.total_amount = total
    sale.save()
    print(f"  ✓ {sale.sale_no} - NT${total}")

print("\n✅ 示例數據添加完成！")
print(f"  鹿隻: {Deer.objects.count()} 隻")
print(f"  產品: {Product.objects.count()} 種")
print(f"  客戶: {Customer.objects.count()} 位")
print(f"  訂單: {Sale.objects.count()} 份")
