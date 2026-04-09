from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ('deerfarm_api', '0004_add_calendar_fields'),
    ]

    operations = [
        migrations.AddField(
            model_name='harvestrecord',
            name='customer',
            field=models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.PROTECT, related_name='harvest_records', to='deerfarm_api.customer', verbose_name='採收客戶'),
        ),
    ]
