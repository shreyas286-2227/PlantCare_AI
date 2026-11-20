
from database import get_all_plants

try:
    plants = get_all_plants()

    print("MySQL connection successful!")
    print("Plant records:")

    for plant in plants:
        print(plant["plant_name"])

except Exception as error:
    print("Database connection failed:")
    print(error)
