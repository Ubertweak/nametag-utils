import csv
import json
import os


FIELD_NAMES = ("name", "category", "group", "username", "password", "gamesGroup")


def convert_csv_to_json(csv_file_path, json_file_path):
    data = []

    with open(csv_file_path, encoding='utf-8') as csvf:
        csv_reader = csv.DictReader(csvf, fieldnames=FIELD_NAMES)
        for rows in csv_reader:
            data.append(rows)

    with open(json_file_path, 'w', encoding='utf-8') as jsonf:
        jsonf.write(json.dumps(data, indent=2))

    print(f"Success! JSON file saved to: {json_file_path}")


convert_csv_to_json('data.csv', 'data.json')
