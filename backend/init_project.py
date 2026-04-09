"""
Project initialization script
Initialize the Django project
"""

import os
import sys
import django

def init_project():
    """Initialize Django project"""
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'deerfarm_project.settings')
    django.setup()
    
    from django.core.management import call_command
    
    print("🔄 Initializing DeerWeb backend project...")
    
    # Run migrations
    print("📊 Running database migrations...")
    try:
        call_command('migrate')
        print("✅ Database migrations completed successfully")
    except Exception as e:
        print(f"❌ Migration failed: {e}")
        return False
    
    # Create default data
    print("📝 Creating initial data...")
    try:
        from deerfarm_api.models import Customer, Product
        
        # Create sample customer if it doesn't exist
        if not Customer.objects.exists():
            Customer.objects.create(
                name="樣本客戶",
                phone="0912345678",
                address="台北市"
            )
            print("✅ Sample customer created")
        
        # Create sample products
        if not Product.objects.exists():
            products = [
                {"product_no": "P001", "name": "鹿茸", "category": "鹿茸", "unit_price": 5000},
                {"product_no": "P002", "name": "鹿血", "category": "鹿血", "unit_price": 3000},
                {"product_no": "P003", "name": "鹿肉", "category": "鹿肉", "unit_price": 2000},
            ]
            for prod in products:
                Product.objects.create(**prod)
            print("✅ Sample products created")
    except Exception as e:
        print(f"⚠️  Could not create sample data: {e}")
    
    print("🎉 Backend initialization completed!")
    print("📌 Next steps:")
    print("   1. python manage.py createsuperuser  # Create admin user")
    print("   2. python manage.py runserver         # Start development server")
    print("   3. Visit http://localhost:8000/admin/ to manage data")
    
    return True

if __name__ == "__main__":
    success = init_project()
    sys.exit(0 if success else 1)
