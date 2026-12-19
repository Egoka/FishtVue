<template>
  <Pagination :total="120" :modelValue="1" :pageSize="10" />
  <Pagination :total="300" :modelValue="3" :visiblePages="7" />
  <Pagination :infoText="true" :modelValue="1" :pageSize="20" :total="500" />
  <Pagination :infoText="true" :pageSizeSelector="true" :modelValue="1" :pageSize="20" :total="500" />
</template>
